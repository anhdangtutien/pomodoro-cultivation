use axum::{
    extract::{
        ws::{Message, WebSocket, WebSocketUpgrade},
        State,
    },
    response::IntoResponse,
    routing::get,
    Json, Router,
};
use futures::{sink::SinkExt, stream::StreamExt};
use shared::{
    combat,
    models::{
        CoTrung, CultivationRealm, Faction, GuMasterRealm, GuMasterStage, LeaderboardEntry,
        LinhThu, PlayerProfile,
    },
    WsMessage,
};
use std::{
    collections::{HashMap, VecDeque},
    net::SocketAddr,
    sync::Arc,
};
use tokio::sync::{mpsc, Mutex, RwLock};
use tracing::info;
use uuid::Uuid;

type Tx = mpsc::UnboundedSender<WsMessage>;

#[derive(Clone)]
struct AppState {
    players: Arc<RwLock<HashMap<Uuid, PlayerProfile>>>,
    connections: Arc<RwLock<HashMap<Uuid, Tx>>>,
    queue: Arc<Mutex<VecDeque<Uuid>>>,
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    info!("Khoi dong Pomodoro Venerable Cloud Server...");

    let state = AppState {
        players: Arc::new(RwLock::new(HashMap::new())),
        connections: Arc::new(RwLock::new(HashMap::new())),
        queue: Arc::new(Mutex::new(VecDeque::new())),
    };

    // Khoi tao cac vi dai nang tren Bang Phong Than (NPC Cultivators & Gu Masters)
    seed_legendary_cultivators(&state).await;

    // Background task xu ly Matchmaking solo PvP real-time
    let match_state = state.clone();
    tokio::spawn(async move {
        matchmaking_worker(match_state).await;
    });

    let app = Router::new()
        .route("/health", get(health_check))
        .route("/api/leaderboard", get(get_leaderboard_api))
        .route("/ws", get(ws_handler))
        .with_state(state);

    let addr = SocketAddr::from(([0, 0, 0, 0], 8088));
    info!("Cloud Server dang lang nghe tai: http://{}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

async fn health_check() -> &'static str {
    "Pomodoro Venerable Server OK"
}

async fn get_leaderboard_api(State(state): State<AppState>) -> Json<Vec<LeaderboardEntry>> {
    let board = generate_leaderboard(&state).await;
    Json(board)
}

async fn ws_handler(
    ws: WebSocketUpgrade,
    State(state): State<AppState>,
) -> impl IntoResponse {
    ws.on_upgrade(|socket| handle_socket(socket, state))
}

async fn handle_socket(socket: WebSocket, state: AppState) {
    let (mut sender, mut receiver) = socket.split();
    let (tx, mut rx) = mpsc::unbounded_channel::<WsMessage>();

    // Forward messages tu channel sang websocket
    let forward_task = tokio::spawn(async move {
        while let Some(msg) = rx.recv().await {
            if let Ok(json_str) = serde_json::to_string(&msg) {
                if sender.send(Message::Text(json_str)).await.is_err() {
                    break;
                }
            }
        }
    });

    let mut current_player_id: Option<Uuid> = None;

    while let Some(Ok(msg)) = receiver.next().await {
        if let Message::Text(text) = msg {
            if let Ok(ws_msg) = serde_json::from_str::<WsMessage>(&text) {
                match ws_msg {
                    WsMessage::RegisterOrLogin { profile } => {
                        let id = profile.id;
                        current_player_id = Some(id);

                        {
                            let mut players = state.players.write().await;
                            players.insert(id, profile.clone());
                        }
                        {
                            let mut conns = state.connections.write().await;
                            conns.insert(id, tx.clone());
                        }

                        info!("Nguoi choi ket noi: {} [{}]", profile.username, profile.faction.display_name());
                        let _ = tx.send(WsMessage::LoginSuccess { profile });

                        // Gui ngay bang xep hang cho client
                        let board = generate_leaderboard(&state).await;
                        let _ = tx.send(WsMessage::LeaderboardData { entries: board });
                    }
                    WsMessage::QueueMatchmaking { player_id } => {
                        info!("Nguoi choi tham gia hang cho Lôi Đài: {}", player_id);
                        let mut q = state.queue.lock().await;
                        if !q.contains(&player_id) {
                            q.push_back(player_id);
                        }
                    }
                    WsMessage::CancelMatchmaking { player_id } => {
                        let mut q = state.queue.lock().await;
                        q.retain(|&id| id != player_id);
                        info!("Nguoi choi huy tim tran: {}", player_id);
                    }
                    WsMessage::RequestLeaderboard => {
                        let board = generate_leaderboard(&state).await;
                        let _ = tx.send(WsMessage::LeaderboardData { entries: board });
                    }
                    _ => {}
                }
            }
        }
    }

    // Clean up khi ngat ket noi
    if let Some(id) = current_player_id {
        info!("Nguoi choi ngat ket noi: {}", id);
        let mut conns = state.connections.write().await;
        conns.remove(&id);
        let mut q = state.queue.lock().await;
        q.retain(|&x| x != id);
    }
    forward_task.abort();
}

/// Worker ghep cap dau 1v1 solo real-time
async fn matchmaking_worker(state: AppState) {
    loop {
        tokio::time::sleep(tokio::time::Duration::from_millis(1500)).await;

        let (p1_id, p2_id) = {
            let mut q = state.queue.lock().await;
            if q.len() >= 2 {
                let p1 = q.pop_front().unwrap();
                let p2 = q.pop_front().unwrap();
                (Some(p1), Some(p2))
            } else if q.len() == 1 {
                // Neu doi mot minh, ghep voi 1 Tu Gia / Co Su ngau nhien tren server de luyen tap!
                let p1 = q.pop_front().unwrap();
                let players = state.players.read().await;
                let bot = players.values().find(|p| p.id != p1).cloned();
                if let Some(bot_p) = bot {
                    (Some(p1), Some(bot_p.id))
                } else {
                    q.push_front(p1);
                    (None, None)
                }
            } else {
                (None, None)
            }
        };

        if let (Some(id1), Some(id2)) = (p1_id, p2_id) {
            let (p1_prof, p2_prof) = {
                let players = state.players.read().await;
                (players.get(&id1).cloned(), players.get(&id2).cloned())
            };

            if let (Some(mut p1), Some(mut p2)) = (p1_prof, p2_prof) {
                info!("=== BAT DAU TRAN DAU: {} vs {} ===", p1.username, p2.username);

                // Mo phong tran danh luong phai bat doi xung
                let result = combat::simulate_battle(&p1, &p2);

                // Cap nhat ELO & Thong ke
                if result.winner_id == p1.id {
                    p1.elo_rating += 25;
                    p1.win_count += 1;
                    p2.elo_rating = p2.elo_rating.saturating_sub(15).max(100);
                    p2.loss_count += 1;
                } else {
                    p2.elo_rating += 25;
                    p2.win_count += 1;
                    p1.elo_rating = p1.elo_rating.saturating_sub(15).max(100);
                    p1.loss_count += 1;
                }

                // Luu lai vao State
                {
                    let mut players = state.players.write().await;
                    players.insert(p1.id, p1.clone());
                    players.insert(p2.id, p2.clone());
                }

                // Gui ket qua tran dau qua WebSocket
                let conns = state.connections.read().await;
                if let Some(tx1) = conns.get(&id1) {
                    let _ = tx1.send(WsMessage::MatchFound {
                        match_id: Uuid::new_v4(),
                        opponent: p2.clone(),
                    });
                    let _ = tx1.send(WsMessage::BattleResult {
                        result: result.clone(),
                        new_elo: p1.elo_rating,
                    });
                }
                if let Some(tx2) = conns.get(&id2) {
                    let _ = tx2.send(WsMessage::MatchFound {
                        match_id: Uuid::new_v4(),
                        opponent: p1.clone(),
                    });
                    let _ = tx2.send(WsMessage::BattleResult {
                        result: result.clone(),
                        new_elo: p2.elo_rating,
                    });
                }
            }
        }
    }
}

/// Tao Bang Xep Hang xep chung ca Ngự Thú và Cổ Sư dua tren Tong Chien Luc (Combat Power)
async fn generate_leaderboard(state: &AppState) -> Vec<LeaderboardEntry> {
    let players = state.players.read().await;
    let mut list: Vec<PlayerProfile> = players.values().cloned().collect();

    // Sap xep giam dan theo Chien Luc (Combat Power)
    list.sort_by(|a, b| b.calculate_combat_power().cmp(&a.calculate_combat_power()));

    list.into_iter()
        .enumerate()
        .map(|(idx, p)| LeaderboardEntry {
            rank: (idx + 1) as u32,
            player_id: p.id,
            username: p.username.clone(),
            faction: p.faction,
            realm_name: p.realm_display(),
            combat_power: p.calculate_combat_power(),
            elo_rating: p.elo_rating,
            win_loss: (p.win_count, p.loss_count),
            streak_days: p.current_streak_days,
        })
        .collect()
}

/// Khoi tao cac Dai Nang Tien Hiep & Co Su huyen thoai tren Bang Phong Than
async fn seed_legendary_cultivators(state: &AppState) {
    let mut players = state.players.write().await;

    // 1. Phuong Nguyen (Co Su Luyen Co - Dai Ma Dau)
    let mut pn = PlayerProfile::new_default("Cổ Nguyệt Phương Nguyên", Faction::CoSu);
    pn.cosu_realm = GuMasterRealm::LucChuyen; // Co Tien
    pn.elo_rating = 2850;
    pn.win_count = 142;
    pn.loss_count = 3;
    pn.current_streak_days = 99;
    pn.total_focus_minutes = 15800;
    pn.active_gus.clear();
    let mut xuan_thu = CoTrung::new_starter("Nguyệt Quang Cổ");
    xuan_thu.name = "Xuân Thu Thiền (Lục Chuyển Tiên Cổ)".to_string();
    xuan_thu.chuyen = 6;
    xuan_thu.atk_bonus = 350;
    xuan_thu.hp_bonus = 600;
    pn.active_gus.push(xuan_thu);
    players.insert(pn.id, pn);

    // 2. Han Lap (Ngu Thu Tu Tien - Han Thao Chi)
    let mut hl = PlayerProfile::new_default("Hàn Lập (Hàn Thỏ Đế)", Faction::NguThu);
    hl.nguthu_realm = CultivationRealm::NguyenAnh;
    hl.elo_rating = 2780;
    hl.win_count = 135;
    hl.loss_count = 8;
    hl.current_streak_days = 85;
    hl.total_focus_minutes = 14200;
    hl.active_pets.clear();
    let mut kim_duong = LinhThu::new("Tiểu Thanh Long", shared::models::Element::Loi);
    kim_duong.name = "Phệ Kim Trùng Vương (Hóa Hình)".to_string();
    kim_duong.level = 45;
    kim_duong.atk = 280;
    kim_duong.def = 220;
    kim_duong.max_hp = 850;
    kim_duong.hp = 850;
    hl.active_pets.push(kim_duong);
    players.insert(hl.id, hl);

    // 3. Bach Ngung Bang (Co Su - Bac Minh Bang Phach The)
    let mut bnb = PlayerProfile::new_default("Bạch Ngưng Băng", Faction::CoSu);
    bnb.cosu_realm = GuMasterRealm::NguChuyen(GuMasterStage::DinhPhong);
    bnb.elo_rating = 2400;
    bnb.win_count = 98;
    bnb.loss_count = 19;
    bnb.current_streak_days = 45;
    bnb.active_gus.clear();
    let mut bang_co = CoTrung::new_starter("Thiết Bì Cổ");
    bang_co.name = "Băng Phách Tiên Cốt Cổ (Ngũ Chuyển)".to_string();
    bang_co.chuyen = 5;
    bang_co.atk_bonus = 180;
    bang_co.def_bonus = 190;
    bnb.active_gus.push(bang_co);
    players.insert(bnb.id, bnb);

    // 4. Tieu Viem (Ngu Thu Tu Tien - Viem De)
    let mut tv = PlayerProfile::new_default("Tiêu Viêm (Viêm Đế)", Faction::NguThu);
    tv.nguthu_realm = CultivationRealm::KetDan(shared::models::KetDanStage::CuuChuyenVienMan);
    tv.elo_rating = 2350;
    tv.win_count = 92;
    tv.loss_count = 21;
    tv.current_streak_days = 38;
    tv.active_pets.clear();
    let mut hoa_ho = LinhThu::new("Tiểu Hỏa Hồ", shared::models::Element::Hoa);
    hoa_ho.name = "Cửu U Huyễn Hỏa Thú (Trưởng Thành)".to_string();
    hoa_ho.level = 32;
    hoa_ho.atk = 190;
    hoa_ho.max_hp = 550;
    hoa_ho.hp = 550;
    tv.active_pets.push(hoa_ho);
    players.insert(tv.id, tv);

    info!("Da khoi tao {} vi Dai Nang tien hiep tren Bang Phong Than!", players.len());
}
