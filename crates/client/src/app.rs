use crate::net::NetworkClient;
use eframe::egui;
use rand::{thread_rng, Rng};
use shared::{
    ai_detection::CameraDetectionMetrics,
    combat::{self, CombatResult},
    models::{
        AiFocusStatus, CoTrung, CultivationRealm, Element, Faction, GuFavoriteFood,
        GuMasterRealm, GuMasterStage, KetDanStage, LeaderboardEntry, LinhThu,
        PlayerProfile, TrucCoStage,
    },
    WsMessage,
};
use std::time::Instant;

#[derive(PartialEq, Eq)]
pub enum ActiveTab {
    TuLuyen,      // Pomodoro & AI Camera Focus
    DongHanh,     // Linh Thú hoặc Cổ Trùng
    LoiDai,       // PvP Solo 1v1
    BangPhongThan, // Bảng xếp hạng chiến lực
    KhoDo,        // Túi đồ & Thức ăn Cổ
}

pub struct PomodoroApp {
    pub profile: PlayerProfile,
    pub active_tab: ActiveTab,

    // Pomodoro Timer
    pub pomodoro_seconds: u32,
    pub session_duration_minutes: u32,
    pub is_timer_running: bool,
    pub last_tick: Instant,

    // AI Camera Detection Metrics
    pub ai_metrics: CameraDetectionMetrics,
    pub ai_camera_active: bool,
    pub simulated_phone_override: bool,

    // Network & Realtime PvP
    pub net: NetworkClient,
    pub is_server_connected: bool,
    pub is_matching: bool,
    pub opponent: Option<PlayerProfile>,
    pub battle_result: Option<CombatResult>,
    pub battle_log_index: usize,

    // Bảng xếp hạng
    pub leaderboard: Vec<LeaderboardEntry>,

    // Thông báo giao diện (Toast message)
    pub toast_message: Option<(String, Instant)>,
}

impl PomodoroApp {
    pub fn new(cc: &eframe::CreationContext<'_>) -> Self {
        // Cài đặt font tiếng Việt Segoe UI từ hệ thống Windows
        Self::setup_vietnamese_font(&cc.egui_ctx);

        let net = NetworkClient::new("ws://127.0.0.1:8088/ws".to_string());
        let default_profile = PlayerProfile::new_default("Bạch Y Tu Giả", Faction::NguThu);

        // Gửi thông tin đăng nhập lên server
        let _ = net.tx.send(WsMessage::RegisterOrLogin {
            profile: default_profile.clone(),
        });

        Self {
            profile: default_profile,
            active_tab: ActiveTab::TuLuyen,
            pomodoro_seconds: 25 * 60,
            session_duration_minutes: 25,
            is_timer_running: false,
            last_tick: Instant::now(),
            ai_metrics: CameraDetectionMetrics::default(),
            ai_camera_active: true,
            simulated_phone_override: false,
            net,
            is_server_connected: false,
            is_matching: false,
            opponent: None,
            battle_result: None,
            battle_log_index: 0,
            leaderboard: Vec::new(),
            toast_message: Some((
                "Chào mừng đạo hữu bước vào con đường Tu Tiên chống Brainrot!".to_string(),
                Instant::now(),
            )),
        }
    }

    fn setup_vietnamese_font(ctx: &egui::Context) {
        let mut fonts = egui::FontDefinitions::default();

        // Đọc font Segoe UI hoặc Arial có sẵn trên Windows để hỗ trợ đầy đủ ký tự Tiếng Việt
        let font_path = if std::path::Path::new("C:\\Windows\\Fonts\\segoeui.ttf").exists() {
            "C:\\Windows\\Fonts\\segoeui.ttf"
        } else {
            "C:\\Windows\\Fonts\\arial.ttf"
        };

        if let Ok(font_bytes) = std::fs::read(font_path) {
            fonts.font_data.insert(
                "vietnamese_font".to_owned(),
                egui::FontData::from_owned(font_bytes),
            );

            fonts
                .families
                .entry(egui::FontFamily::Proportional)
                .or_default()
                .insert(0, "vietnamese_font".to_owned());

            fonts
                .families
                .entry(egui::FontFamily::Monospace)
                .or_default()
                .push("vietnamese_font".to_owned());

            ctx.set_fonts(fonts);
        }
    }

    pub fn set_toast(&mut self, msg: &str) {
        self.toast_message = Some((msg.to_string(), Instant::now()));
    }

    /// Xử lý các gói tin nhận từ WebSocket Server
    pub fn poll_network(&mut self) {
        let mut incoming = Vec::new();
        if let Ok(mut rx) = self.net.rx.try_lock() {
            while let Ok(msg) = rx.try_recv() {
                incoming.push(msg);
            }
        }

        for msg in incoming {
            match msg {
                WsMessage::LoginSuccess { profile } => {
                    self.set_toast(&format!("Đã kết nối Cloud Server! Xin chào {}", profile.username));
                }
                WsMessage::MatchFound { opponent, .. } => {
                    self.opponent = Some(opponent.clone());
                    self.is_matching = false;
                    self.set_toast(&format!("ĐÃ TÌM THẤY ĐỐI THỦ: {} [{}]!", opponent.username, opponent.realm_display()));
                }
                WsMessage::BattleResult { result, new_elo } => {
                    self.profile.elo_rating = new_elo;
                    if result.winner_id == self.profile.id {
                        self.profile.win_count += 1;
                        self.profile.inventory.linh_thach += 50;
                        self.profile.inventory.nguyen_thach += 50;
                        self.set_toast("CHIẾN THẮNG LÔI ĐÀI! +25 ELO, +50 Linh Thạch!");
                    } else {
                        self.profile.loss_count += 1;
                        self.set_toast("ĐÃ THUA TRẬN! Hãy nỗ lực học bài nâng cao chiến lực!");
                    }
                    self.battle_result = Some(result);
                    self.battle_log_index = 0;
                }
                WsMessage::LeaderboardData { entries } => {
                    self.leaderboard = entries;
                }
                WsMessage::ErrorMessage { message } => {
                    self.set_toast(&format!("Lỗi: {}", message));
                }
                _ => {}
            }
        }

        if let Ok(c) = self.net.is_connected.try_lock() {
            self.is_server_connected = *c;
        }
    }

    /// Cập nhật thời gian Pomodoro và AI Camera
    pub fn update_timer(&mut self) {
        let now = Instant::now();
        if now.duration_since(self.last_tick).as_secs() >= 1 {
            self.last_tick = now;

            if self.is_timer_running && self.pomodoro_seconds > 0 {
                // Cập nhật AI Camera
                if self.ai_camera_active {
                    if self.simulated_phone_override {
                        self.ai_metrics.update(true, false, true, 0.95);
                    } else {
                        self.ai_metrics.simulate_tick();
                    }
                }

                // Nếu bị dính tâm ma (cầm điện thoại), phạt không tính giờ tập trung
                if self.ai_metrics.current_status == AiFocusStatus::TamMaXamNhap {
                    // Cảnh báo tâm ma
                    if self.pomodoro_seconds % 5 == 0 {
                        self.set_toast("⚠️ TÂM MA XÂM NHẬP: AI phát hiện điện thoại! Mau cất đi kẻo tẩu hỏa nhập ma!");
                    }
                } else {
                    self.pomodoro_seconds -= 1;
                }

                // Hoàn thành phiên Pomodoro!
                if self.pomodoro_seconds == 0 {
                    self.is_timer_running = false;
                    self.on_session_complete();
                }
            }
        }
    }

    /// Hoàn thành 1 phiên Pomodoro học bài thành công
    pub fn on_session_complete(&mut self) {
        let mins = self.session_duration_minutes;
        self.profile.total_focus_minutes += mins;
        self.profile.focus_sessions_completed += 1;

        // Thưởng Tu Vi EXP
        let exp_gain = mins * 10;
        self.profile.tu_vi_exp += exp_gain;
        self.set_toast(&format!("🎉 BẾ QUAN THÀNH CÔNG {} phút! Thu được +{} Tu Vi EXP!", mins, exp_gain));

        // Thưởng tiền tệ
        self.profile.inventory.linh_thach += mins * 2;
        self.profile.inventory.nguyen_thach += mins * 2;

        // Thưởng ngẫu nhiên thức ăn Cổ trùng & Linh thảo
        let mut rng = thread_rng();
        let food_roll = rng.gen_range(0..5);
        match food_roll {
            0 => {
                self.profile.inventory.food_nguyet_lan += 2;
                self.set_toast("Thu hoạch được 2x Nguyệt Lan Diệp (Lá hoa lan ánh trăng)!");
            }
            1 => {
                self.profile.inventory.food_thanh_truc += 2;
                self.set_toast("Ủ được 2x Thanh Trúc Tửu (Rượu trúc tinh khiết)!");
            }
            2 => {
                self.profile.inventory.food_hac_tru += 2;
                self.set_toast("Săn được 2x Hắc Trư Nhục (Thịt heo rừng vằn đen)!");
            }
            3 => {
                self.profile.inventory.food_thien_nien_doc += 1;
                self.set_toast("Thu hái được 1x Thiên Niên Độc Thảo!");
            }
            _ => {
                self.profile.inventory.food_bach_hoa += 2;
                self.set_toast("Hút được 2x Bách Hoa Mật (Mật hoa trăm loài)!");
            }
        }

        // Tăng EXP cho tất cả Linh thú nếu là Ngự Thú Sư
        if self.profile.faction == Faction::NguThu {
            let mut level_up_msgs = Vec::new();
            for pet in &mut self.profile.active_pets {
                if pet.gain_exp(exp_gain) {
                    level_up_msgs.push(format!("Linh thú [{}] đã thăng lên cấp {}!", pet.name, pet.level));
                }
            }
            for msg in level_up_msgs {
                self.set_toast(&msg);
            }
        }

        // Kiểm tra đột phá cảnh giới
        self.check_realm_breakthrough();

        // Đồng bộ dữ liệu lên server
        let _ = self.net.tx.send(WsMessage::RegisterOrLogin {
            profile: self.profile.clone(),
        });
    }

    /// Kiểm tra và đột phá cảnh giới Tu Tiên / Cổ Sư
    pub fn check_realm_breakthrough(&mut self) {
        if self.profile.tu_vi_exp >= self.profile.tu_vi_max {
            self.profile.tu_vi_exp -= self.profile.tu_vi_max;
            self.profile.tu_vi_max = (self.profile.tu_vi_max as f32 * 1.35) as u32;

            match self.profile.faction {
                Faction::NguThu => {
                    match self.profile.nguthu_realm {
                        CultivationRealm::PhamNhan => {
                            self.profile.nguthu_realm = CultivationRealm::LuyenKhi(1);
                        }
                        CultivationRealm::LuyenKhi(lvl) => {
                            if lvl < 10 {
                                self.profile.nguthu_realm = CultivationRealm::LuyenKhi(lvl + 1);
                                self.set_toast(&format!("ĐỘT PHÁ THÀNH CÔNG! Thăng lên Luyện Khí Tầng {}!", lvl + 1));
                            } else {
                                self.profile.nguthu_realm = CultivationRealm::TrucCo(TrucCoStage::SoKy);
                                self.set_toast("KINH THIÊN ĐỘNG ĐỊA! Đột phá bình cảnh thăng lên TRÚC CƠ (Sơ Kỳ)! Mở khóa slot linh thú thứ 2!");
                            }
                        }
                        CultivationRealm::TrucCo(st) => match st {
                            TrucCoStage::SoKy => {
                                self.profile.nguthu_realm = CultivationRealm::TrucCo(TrucCoStage::TrungKy);
                                self.set_toast("Thăng lên Trúc Cơ (Trung Kỳ)!");
                            }
                            TrucCoStage::TrungKy => {
                                self.profile.nguthu_realm = CultivationRealm::TrucCo(TrucCoStage::HauKy);
                                self.set_toast("Thăng lên Trúc Cơ (Hậu Kỳ)!");
                            }
                            TrucCoStage::HauKy => {
                                self.profile.nguthu_realm = CultivationRealm::TrucCo(TrucCoStage::VienMan);
                                self.set_toast("Thăng lên Trúc Cơ (Viên Mãn)!");
                            }
                            TrucCoStage::VienMan => {
                                self.profile.nguthu_realm = CultivationRealm::KetDan(KetDanStage::HaPham);
                                self.set_toast("NGƯNG KẾT KIM ĐAN! Thăng lên KẾT ĐAN KỲ! Mở khóa slot linh thú thứ 3 (Tam Giác Trận)! 🎉");
                            }
                        },
                        CultivationRealm::KetDan(st) => match st {
                            KetDanStage::HaPham => {
                                self.profile.nguthu_realm = CultivationRealm::KetDan(KetDanStage::TrungPham);
                                self.set_toast("Kim Đan lột xác thăng lên Trung Phẩm!");
                            }
                            KetDanStage::TrungPham => {
                                self.profile.nguthu_realm = CultivationRealm::KetDan(KetDanStage::ThuongPham);
                                self.set_toast("Thăng lên Thượng Phẩm Kim Đan!");
                            }
                            KetDanStage::ThuongPham => {
                                self.profile.nguthu_realm = CultivationRealm::KetDan(KetDanStage::CuuChuyenVienMan);
                                self.set_toast("CỬU CHUYỂN KIM ĐAN VIÊN MÃN! Uy chấn bát hoang!");
                            }
                            KetDanStage::CuuChuyenVienMan => {
                                self.profile.nguthu_realm = CultivationRealm::NguyenAnh;
                                self.set_toast("VỠ ĐAN HÓA ANH! Bước vào NGUYÊN ANH KỲ ĐẠI NĂNG!");
                            }
                        },
                        CultivationRealm::NguyenAnh => {
                            self.set_toast("Đã đạt Nguyên Anh Đỉnh Phong!");
                        }
                    }
                }
                Faction::CoSu => {
                    let next_stage = |st: GuMasterStage| match st {
                        GuMasterStage::SoGiai => GuMasterStage::TrungGiai,
                        GuMasterStage::TrungGiai => GuMasterStage::CaoGiai,
                        GuMasterStage::CaoGiai => GuMasterStage::DinhPhong,
                        GuMasterStage::DinhPhong => GuMasterStage::SoGiai,
                    };

                    match self.profile.cosu_realm {
                        GuMasterRealm::PhamNhan => {
                            self.profile.cosu_realm = GuMasterRealm::NhatChuyen(GuMasterStage::SoGiai);
                        }
                        GuMasterRealm::NhatChuyen(st) => {
                            if st == GuMasterStage::DinhPhong {
                                self.profile.cosu_realm = GuMasterRealm::NhiChuyen(GuMasterStage::SoGiai);
                                self.set_toast("ĐỘT PHÁ NHỊ CHUYỂN CỔ SƯ (Xích Thiết Chân Nguyên)! Mở khóa thêm slot Cổ!");
                            } else {
                                self.profile.cosu_realm = GuMasterRealm::NhatChuyen(next_stage(st));
                                self.set_toast("Chân nguyên thăng tiến tiểu cảnh giới!");
                            }
                        }
                        GuMasterRealm::NhiChuyen(st) => {
                            if st == GuMasterStage::DinhPhong {
                                self.profile.cosu_realm = GuMasterRealm::TamChuyen(GuMasterStage::SoGiai);
                                self.set_toast("ĐỘT PHÁ TAM CHUYỂN CỔ SƯ (Bạch Ngân Chân Nguyên)!");
                            } else {
                                self.profile.cosu_realm = GuMasterRealm::NhiChuyen(next_stage(st));
                            }
                        }
                        GuMasterRealm::TamChuyen(st) => {
                            if st == GuMasterStage::DinhPhong {
                                self.profile.cosu_realm = GuMasterRealm::TuChuyen(GuMasterStage::SoGiai);
                                self.set_toast("ĐỘT PHÁ TỨ CHUYỂN CỔ SƯ (Hoàng Kim Chân Nguyên)! Bộ Ngũ Hành Cổ hoàn chỉnh!");
                            } else {
                                self.profile.cosu_realm = GuMasterRealm::TamChuyen(next_stage(st));
                            }
                        }
                        GuMasterRealm::TuChuyen(st) => {
                            if st == GuMasterStage::DinhPhong {
                                self.profile.cosu_realm = GuMasterRealm::NguChuyen(GuMasterStage::SoGiai);
                                self.set_toast("ĐỘT PHÁ NGŨ CHUYỂN CỔ SƯ (Tử Tinh Chân Nguyên)! Phàm trần cực hạn!");
                            } else {
                                self.profile.cosu_realm = GuMasterRealm::TuChuyen(next_stage(st));
                            }
                        }
                        GuMasterRealm::NguChuyen(st) => {
                            if st == GuMasterStage::DinhPhong {
                                self.profile.cosu_realm = GuMasterRealm::LucChuyen;
                                self.set_toast("THĂNG TIÊN THÀNH CÔNG! BƯỚC VÀO LỤC CHUYỂN CỔ TIEN (Thanh Đề Tiên Nguyên)!");
                            } else {
                                self.profile.cosu_realm = GuMasterRealm::NguChuyen(next_stage(st));
                            }
                        }
                        _ => {
                            self.set_toast("Cổ Tiên cảnh giới cao thâm khôn lường!");
                        }
                    }
                }
            }
        }
    }
}

impl eframe::App for PomodoroApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        // Tần số cập nhật
        ctx.request_repaint_after(std::time::Duration::from_millis(200));

        self.poll_network();
        self.update_timer();

        // 1. TOP HEADER PANEL: Hồ sơ nhân vật & Cảnh giới & Trạng thái Cloud
        egui::TopBottomPanel::top("top_header").show(ctx, |ui| {
            ui.add_space(6.0);
            ui.horizontal(|ui| {
                ui.heading("⚡ POMODORO TIÊN LỘ (POMODORO CULTIVATION)");
                ui.separator();

                // Faction Badge
                let faction_color = match self.profile.faction {
                    Faction::NguThu => egui::Color32::from_rgb(50, 180, 255),
                    Faction::CoSu => egui::Color32::from_rgb(220, 80, 80),
                };
                ui.colored_label(faction_color, format!("⚔️ {}", self.profile.faction.display_name()));

                ui.separator();
                ui.label(format!("👤 Đạo Hiệu: {}", self.profile.username));
                ui.label(format!("🔮 Cảnh Giới: {}", self.profile.realm_display()));

                let cp = self.profile.calculate_combat_power();
                ui.colored_label(egui::Color32::from_rgb(255, 215, 0), format!("🗡️ Chiến Lực: {}", cp));
                ui.colored_label(egui::Color32::LIGHT_GREEN, format!("🏆 ELO: {}", self.profile.elo_rating));

                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                    if self.is_server_connected {
                        ui.colored_label(egui::Color32::GREEN, "🟢 Cloud Server: Online");
                    } else {
                        ui.colored_label(egui::Color32::RED, "🔴 Cloud Server: Offline (Port 8088)");
                    }

                    if ui.button("🔄 Đổi Phái / Reset").clicked() {
                        let new_faction = if self.profile.faction == Faction::NguThu {
                            Faction::CoSu
                        } else {
                            Faction::NguThu
                        };
                        self.profile = PlayerProfile::new_default(&self.profile.username, new_faction);
                        self.set_toast(&format!("Đã chuyển sang đạo lộ: {}", new_faction.display_name()));
                    }
                });
            });

            ui.add_space(4.0);

            // Navigation Tab Bar
            ui.horizontal(|ui| {
                ui.selectable_value(&mut self.active_tab, ActiveTab::TuLuyen, "🧘 Tu Luyện (Pomodoro & Camera)");
                let comp_label = match self.profile.faction {
                    Faction::NguThu => "🦁 Linh Thú Đồng Hành",
                    Faction::CoSu => "🦗 Cổ Trùng & Sát Chiêu",
                };
                ui.selectable_value(&mut self.active_tab, ActiveTab::DongHanh, comp_label);
                ui.selectable_value(&mut self.active_tab, ActiveTab::LoiDai, "⚔️ Luận Đạo Lôi Đài (PvP 1v1)");
                ui.selectable_value(&mut self.active_tab, ActiveTab::BangPhongThan, "🏆 Bảng Phong Thần (Ranking)");
                ui.selectable_value(&mut self.active_tab, ActiveTab::KhoDo, "🎒 Túi Trữ Vật & Thức Ăn Cổ");
            });
            ui.add_space(4.0);
        });

        // 2. BOTTOM NOTIFICATION BAR
        egui::TopBottomPanel::bottom("bottom_toast").show(ctx, |ui| {
            ui.horizontal(|ui| {
                if let Some((msg, time)) = &self.toast_message {
                    if time.elapsed().as_secs() < 8 {
                        ui.label(format!("📢 {}", msg));
                    }
                }
                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                    ui.label(format!("Streak: 🔥 {} ngày | Tổng học: ⏳ {} phút", self.profile.current_streak_days, self.profile.total_focus_minutes));
                });
            });
        });

        // 3. MAIN CENTRAL VIEW
        egui::CentralPanel::default().show(ctx, |ui| {
            match self.active_tab {
                ActiveTab::TuLuyen => self.render_pomodoro_tab(ui),
                ActiveTab::DongHanh => self.render_companion_tab(ui),
                ActiveTab::LoiDai => self.render_pvp_tab(ui),
                ActiveTab::BangPhongThan => self.render_leaderboard_tab(ui),
                ActiveTab::KhoDo => self.render_inventory_tab(ui),
            }
        });
    }
}

impl PomodoroApp {
    /// TAB 1: TU LUYỆN (POMODORO & AI CAMERA DETECTION CHỐNG BRAINROT)
    fn render_pomodoro_tab(&mut self, ui: &mut egui::Ui) {
        ui.heading("🧘 ĐỘNG PHỦ BẾ QUAN: THIÊN NHÃN GIÁM SÁT (ANTI-BRAINROT)");
        ui.label("AI Camera giám sát trực tiếp trên thiết bị (On-Device Local AI). Cầm điện thoại lướt mạng sẽ kích hoạt Tâm Ma Xâm Nhập!");
        ui.separator();

        ui.columns(2, |cols| {
            // Cột trái: Đồng hồ đếm ngược Pomodoro
            cols[0].vertical(|ui| {
                ui.group(|ui| {
                    ui.heading("⏳ Thời Gian Vận Khí");
                    let mins = self.pomodoro_seconds / 60;
                    let secs = self.pomodoro_seconds % 60;
                    let time_str = format!("{:02}:{:02}", mins, secs);

                    ui.vertical_centered(|ui| {
                        ui.add_space(10.0);
                        ui.label(egui::RichText::new(time_str).size(52.0).strong().color(egui::Color32::from_rgb(80, 220, 140)));
                        ui.add_space(10.0);

                        ui.horizontal(|ui| {
                            if !self.is_timer_running {
                                if ui.button("▶️ Bắt Đầu Bế Quan").clicked() {
                                    self.is_timer_running = true;
                                    self.last_tick = Instant::now();
                                    self.set_toast("Đã bắt đầu bế quan! Đạo tâm thanh tịnh, cấm chỉ dùng điện thoại!");
                                }
                            } else {
                                if ui.button("⏸️ Tạm Dừng").clicked() {
                                    self.is_timer_running = false;
                                    self.set_toast("Đã tạm dừng tu luyện.");
                                }
                            }

                            if ui.button("🔄 Đặt Lại").clicked() {
                                self.is_timer_running = false;
                                self.pomodoro_seconds = self.session_duration_minutes * 60;
                            }
                        });

                        ui.add_space(8.0);
                        ui.horizontal(|ui| {
                            ui.label("Chọn thời lượng:");
                            if ui.selectable_label(self.session_duration_minutes == 25, "25 phút (Tiêu chuẩn)").clicked() {
                                self.session_duration_minutes = 25;
                                self.pomodoro_seconds = 25 * 60;
                            }
                            if ui.selectable_label(self.session_duration_minutes == 50, "50 phút (Đại chu thiên)").clicked() {
                                self.session_duration_minutes = 50;
                                self.pomodoro_seconds = 50 * 60;
                            }
                            if ui.selectable_label(self.session_duration_minutes == 5, "5 phút (Nghỉ / Test nhanh)").clicked() {
                                self.session_duration_minutes = 5;
                                self.pomodoro_seconds = 5 * 60;
                            }
                        });
                    });
                });

                ui.add_space(10.0);
                ui.group(|ui| {
                    ui.label("📈 Tiến Trình Tu Vi Cảnh Giới:");
                    let progress = self.profile.tu_vi_exp as f32 / self.profile.tu_vi_max as f32;
                    ui.add(egui::ProgressBar::new(progress).text(format!("{}/{} EXP Tu Vi", self.profile.tu_vi_exp, self.profile.tu_vi_max)));

                    if ui.button("⚡ Đột Phá Bình Cảnh (Khi đầy EXP)").clicked() {
                        self.check_realm_breakthrough();
                    }
                });
            });

            // Cột phải: AI Camera Detection & Cảnh Báo Tâm Ma
            cols[1].vertical(|ui| {
                ui.group(|ui| {
                    ui.heading("👁️ Thiên Nhãn Pháp Trận (AI Camera Detection)");
                    ui.checkbox(&mut self.ai_camera_active, "Bật Camera AI giám sát thời gian thực");

                    ui.add_space(8.0);

                    // Trạng thái AI
                    let status_color = match self.ai_metrics.current_status {
                        AiFocusStatus::NhapDinh => egui::Color32::GREEN,
                        AiFocusStatus::TamThanBatDinh => egui::Color32::YELLOW,
                        AiFocusStatus::TamMaXamNhap => egui::Color32::RED,
                        AiFocusStatus::LyKhaiViTri => egui::Color32::GRAY,
                    };

                    ui.colored_label(status_color, egui::RichText::new(self.ai_metrics.current_status.status_text()).size(16.0).strong());

                    ui.add_space(6.0);
                    ui.label(format!("• Nhận diện khuôn mặt: {}", if self.ai_metrics.face_detected { "Có" } else { "Không" }));
                    ui.label(format!("• Ánh mắt tập trung: {}", if self.ai_metrics.eye_on_screen { "Đúng" } else { "Lơ đãng" }));
                    ui.label(format!("• Phát hiện Điện Thoại (Cell Phone): {}", if self.ai_metrics.phone_detected { "CÓ (TÂM MA!)" } else { "An toàn" }));
                    ui.label(format!("• Độ tin cậy phát hiện: {:.1}%", self.ai_metrics.phone_confidence * 100.0));

                    ui.add_space(10.0);
                    ui.separator();
                    ui.label("🧪 Bảng Điều Khiển Giả Lập AI (Test Trực Tiếp):");
                    ui.horizontal(|ui| {
                        if ui.button("📱 Giả lập: Cầm Điện Thoại Lướt TikTok").clicked() {
                            self.simulated_phone_override = true;
                            self.ai_metrics.update(true, false, true, 0.98);
                            self.set_toast("AI phát hiện điện thoại! Trạng thái chuyển sang TÂM MA XÂM NHẬP!");
                        }
                        if ui.button("📖 Giả lập: Bỏ Điện Thoại, Học Bài").clicked() {
                            self.simulated_phone_override = false;
                            self.ai_metrics.update(true, true, false, 0.02);
                            self.set_toast("Đã quay lại trạng thái Nhập Định!");
                        }
                    });
                });
            });
        });
    }

    /// TAB 2: ĐỒNG HÀNH (LINH THÚ HOẶC CỔ TRÙNG)
    fn render_companion_tab(&mut self, ui: &mut egui::Ui) {
        match self.profile.faction {
            Faction::NguThu => self.render_nguthu_view(ui),
            Faction::CoSu => self.render_cosu_view(ui),
        }
    }

    /// Hiển thị dành cho Ngự Thú Sư: Slot 1 Luyện Khí, Slot 2 Trúc Cơ, Slot 3 Kết Đan
    fn render_nguthu_view(&mut self, ui: &mut egui::Ui) {
        let max_slots = self.profile.nguthu_realm.max_pet_slots();
        ui.heading("🦁 LINH THÚ ĐỒNG HÀNH (NGỰ THÚ CHI ĐẠO)");
        ui.label(format!("Hệ thống giới hạn: Luyện Khí nuôi 1 | Trúc Cơ nuôi 2 | Kết Đan nuôi 3. Hiện tại: {}/{} Slot khả dụng.", self.profile.active_pets.len(), max_slots));
        ui.separator();

        if self.profile.active_pets.is_empty() {
            ui.label("Chưa có linh thú nào. Hãy hoàn thành bế quan hoặc thu phục linh thú đầu tiên!");
        }

        // Danh sách Linh Thú
        let mut pet_to_feed_idx: Option<usize> = None;
        for (idx, pet) in self.profile.active_pets.iter().enumerate() {
            ui.group(|ui| {
                ui.horizontal(|ui| {
                    ui.heading(format!("[Slot {}] {}", idx + 1, pet.name));
                    ui.colored_label(egui::Color32::LIGHT_BLUE, format!("Hệ: {}", pet.element.name()));
                    ui.colored_label(egui::Color32::KHAKI, format!("Giai đoạn: {}", pet.tier.display_name()));
                    ui.label(format!("Cấp: {}", pet.level));
                    ui.colored_label(egui::Color32::from_rgb(255, 215, 0), format!("Chiến Lực: {}", pet.combat_power()));
                });

                ui.horizontal(|ui| {
                    ui.label(format!("❤️ HP: {}/{}", pet.hp, pet.max_hp));
                    ui.label(format!("⚔️ Công: {}", pet.atk));
                    ui.label(format!("🛡️ Thủ: {}", pet.def));
                    ui.label(format!("⚡ Tốc: {}", pet.spd));
                });

                ui.label(format!("🌟 Tuyệt Kỹ [{}]: {}", pet.skill_name, pet.skill_description));

                ui.horizontal(|ui| {
                    let exp_prog = pet.exp as f32 / pet.max_exp as f32;
                    ui.add(egui::ProgressBar::new(exp_prog).text(format!("{}/{} EXP", pet.exp, pet.max_exp)));

                    if ui.button("💊 Cho Ăn Đan Dược (+50 EXP)").clicked() {
                        pet_to_feed_idx = Some(idx);
                    }
                });
            });
            ui.add_space(6.0);
        }

        if let Some(idx) = pet_to_feed_idx {
            if self.profile.inventory.linh_thach >= 20 {
                self.profile.inventory.linh_thach -= 20;
                if self.profile.active_pets[idx].gain_exp(60) {
                    self.set_toast("Linh thú đã thăng cấp!");
                } else {
                    self.set_toast("Đã cho linh thú ăn linh dược!");
                }
            } else {
                self.set_toast("Không đủ Linh Thạch! Hãy học thêm Pomodoro để tích lũy!");
            }
        }

        ui.add_space(10.0);
        if self.profile.active_pets.len() < max_slots {
            if ui.button(format!("➕ Thu Phục Thêm Linh Thú ({}/{})", self.profile.active_pets.len(), max_slots)).clicked() {
                let (name, elem) = match self.profile.active_pets.len() {
                    1 => ("Tiểu Thanh Long", Element::Loi),
                    2 => ("Huyền Quy", Element::Thuy),
                    _ => ("Cửu Vĩ Linh Miêu", Element::Phong),
                };
                self.profile.active_pets.push(LinhThu::new(name, elem));
                self.set_toast(&format!("Chúc mừng! Thu phục thành công [{}]!", name));
            }
        } else {
            ui.label(egui::RichText::new("⚠️ Đã đạt giới hạn slot linh thú của cảnh giới hiện tại. Hãy nâng cảnh giới (Trúc Cơ / Kết Đan) để mở thêm slot!").color(egui::Color32::KHAKI));
        }
    }

    /// Hiển thị dành cho Cổ Sư: Luyện Cổ, Dưỡng Cổ, Ăn thức ăn yêu thích để tiến hóa
    fn render_cosu_view(&mut self, ui: &mut egui::Ui) {
        let max_gus = self.profile.cosu_realm.max_gu_slots();
        ui.heading("🦗 CỔ SƯ KHÔNG KHIẾU: DƯỠNG CỔ & TIẾN HÓA");
        ui.label(format!("Cảnh giới: {}. Sức chứa Không Khiếu: {}/{} Cổ Trùng.", self.profile.cosu_realm.display_name(), self.profile.active_gus.len(), max_gus));
        ui.label("Cơ chế tiến hóa: Mỗi con Cổ chỉ ăn loại thức ăn mà nó ưa thích. Khi ăn no số lượng yêu cầu, Cổ sẽ TIẾN HÓA thăng Chuyển!");
        ui.separator();

        let mut gu_to_feed: Option<(usize, GuFavoriteFood)> = None;
        let mut gu_to_evolve: Option<usize> = None;

        for (idx, gu) in self.profile.active_gus.iter().enumerate() {
            ui.group(|ui| {
                ui.horizontal(|ui| {
                    let chuyen_color = if gu.chuyen >= 6 {
                        egui::Color32::from_rgb(255, 100, 255) // Tiên Cổ màu tím sáng
                    } else {
                        egui::Color32::from_rgb(255, 180, 50)
                    };
                    ui.heading(format!("[{}] {}", gu.role.display_name(), gu.name));
                    ui.colored_label(chuyen_color, format!("Cấp: Chuyển {} ({})", gu.chuyen, if gu.chuyen >= 6 { "TIÊN CỔ" } else { "Phàm Cổ" }));
                    ui.colored_label(egui::Color32::from_rgb(255, 215, 0), format!("Chiến Lực: {}", gu.combat_power()));
                });

                ui.horizontal(|ui| {
                    ui.label(format!("+{} Máu", gu.hp_bonus));
                    ui.label(format!("+{} Công", gu.atk_bonus));
                    ui.label(format!("+{} Thủ", gu.def_bonus));
                    ui.label(format!("+{} Tốc", gu.spd_bonus));
                });

                ui.label(format!("⚡ Kỹ năng [{}]: {}", gu.skill_name, gu.skill_description));

                // HIỂN THỊ THỨC ĂN YÊU THÍCH ĐỂ TIẾN HÓA
                ui.separator();
                ui.horizontal(|ui| {
                    ui.label(egui::RichText::new(format!("🍽️ Thức Ăn Yêu Thích: {}", gu.favorite_food.display_name())).color(egui::Color32::LIGHT_GREEN));
                    ui.label(format!("Đã ăn: {}/{} phần", gu.current_food_eaten, gu.food_needed_for_evolution));
                });

                ui.horizontal(|ui| {
                    // Kiểm tra người chơi có sẵn thức ăn này trong kho không
                    let food_stock = match gu.favorite_food {
                        GuFavoriteFood::NguyetLanDiep => self.profile.inventory.food_nguyet_lan,
                        GuFavoriteFood::ThanhTrucTuu => self.profile.inventory.food_thanh_truc,
                        GuFavoriteFood::HacTruNhuc => self.profile.inventory.food_hac_tru,
                        GuFavoriteFood::BachHoaMat => self.profile.inventory.food_bach_hoa,
                        GuFavoriteFood::HoangKimDiep => self.profile.inventory.food_hoang_kim,
                        GuFavoriteFood::LacPhachThuy => self.profile.inventory.food_lac_phach,
                        GuFavoriteFood::ThienNienDoc => self.profile.inventory.food_thien_nien_doc,
                    };

                    ui.label(format!("(Còn trong kho: {} cái)", food_stock));

                    if ui.button("🍴 Cho Ăn 1 Phần").clicked() {
                        gu_to_feed = Some((idx, gu.favorite_food.clone()));
                    }

                    if gu.can_evolve() {
                        if ui.button("🔥 TIẾN HÓA THĂNG CHUYỂN! 🔥").clicked() {
                            gu_to_evolve = Some(idx);
                        }
                    }
                });
            });
            ui.add_space(6.0);
        }

        // Xử lý cho Cổ ăn
        if let Some((idx, food)) = gu_to_feed {
            let has_food = match food {
                GuFavoriteFood::NguyetLanDiep => self.profile.inventory.food_nguyet_lan > 0,
                GuFavoriteFood::ThanhTrucTuu => self.profile.inventory.food_thanh_truc > 0,
                GuFavoriteFood::HacTruNhuc => self.profile.inventory.food_hac_tru > 0,
                GuFavoriteFood::BachHoaMat => self.profile.inventory.food_bach_hoa > 0,
                GuFavoriteFood::HoangKimDiep => self.profile.inventory.food_hoang_kim > 0,
                GuFavoriteFood::LacPhachThuy => self.profile.inventory.food_lac_phach > 0,
                GuFavoriteFood::ThienNienDoc => self.profile.inventory.food_thien_nien_doc > 0,
            };

            if has_food {
                match food {
                    GuFavoriteFood::NguyetLanDiep => self.profile.inventory.food_nguyet_lan -= 1,
                    GuFavoriteFood::ThanhTrucTuu => self.profile.inventory.food_thanh_truc -= 1,
                    GuFavoriteFood::HacTruNhuc => self.profile.inventory.food_hac_tru -= 1,
                    GuFavoriteFood::BachHoaMat => self.profile.inventory.food_bach_hoa -= 1,
                    GuFavoriteFood::HoangKimDiep => self.profile.inventory.food_hoang_kim -= 1,
                    GuFavoriteFood::LacPhachThuy => self.profile.inventory.food_lac_phach -= 1,
                    GuFavoriteFood::ThienNienDoc => self.profile.inventory.food_thien_nien_doc -= 1,
                }
                let res = self.profile.active_gus[idx].feed(&food, 1);
                if let Ok(msg) = res {
                    self.set_toast(&msg);
                }
            } else {
                self.set_toast("Trong kho không còn thức ăn này! Hãy học thêm Pomodoro để thu thập!");
            }
        }

        // Xử lý Cổ tiến hóa
        if let Some(idx) = gu_to_evolve {
            match self.profile.active_gus[idx].evolve() {
                Ok(msg) => self.set_toast(&msg),
                Err(err) => self.set_toast(&err),
            }
        }

        ui.add_space(10.0);
        if self.profile.active_gus.len() < max_gus {
            if ui.button("➕ Hợp Luyện Thu Nhận Cổ Mới").clicked() {
                let new_gu = CoTrung::new_starter("Tửu Trùng");
                self.profile.active_gus.push(new_gu);
                self.set_toast("Thu nhận Tửu Trùng (Chuyển 1) vào Không Khiếu!");
            }
        }
    }

    /// TAB 3: LUẬN ĐẠO LÔI ĐÀI (SOLO 1V1 REAL-TIME CLOUD PVP)
    fn render_pvp_tab(&mut self, ui: &mut egui::Ui) {
        ui.heading("⚔️ VẠN THÚ ĐÀI / LUẬN ĐẠO LÔI ĐÀI (SOLO 1v1)");
        ui.label("Đấu trường đối kháng bất đối xứng: Ngự Thú Sư (3 Pet) vs Cổ Sư (Combo Sát Chiêu). Kết nối Cloud Server ghép trận thời gian thực.");
        ui.separator();

        ui.horizontal(|ui| {
            if !self.is_matching && self.battle_result.is_none() {
                if ui.button("🔍 Ghép Trận Online (Cloud Server WebSocket)").clicked() {
                    self.is_matching = true;
                    let _ = self.net.tx.send(WsMessage::QueueMatchmaking {
                        player_id: self.profile.id,
                    });
                    self.set_toast("Đang tìm đối thủ trên Cloud Server...");
                }

                if ui.button("🤖 Đấu Tập Offline Với Tu Giả Ảo").clicked() {
                    let bot = PlayerProfile::new_default("Bạch Ngưng Băng (Ảo)", Faction::CoSu);
                    let res = combat::simulate_battle(&self.profile, &bot);
                    self.opponent = Some(bot);
                    self.battle_result = Some(res);
                    self.battle_log_index = 0;
                    self.set_toast("Đã xong trận đấu tập offline!");
                }
            } else if self.is_matching {
                ui.label(egui::RichText::new("⏳ Đang tìm kiếm đối thủ trong cõi hồng trần...").color(egui::Color32::YELLOW));
                if ui.button("Hủy Tìm Kiếm").clicked() {
                    self.is_matching = false;
                    let _ = self.net.tx.send(WsMessage::CancelMatchmaking {
                        player_id: self.profile.id,
                    });
                }
            } else if self.battle_result.is_some() {
                if ui.button("🔄 Trở Lại / Đấu Trận Mới").clicked() {
                    self.battle_result = None;
                    self.opponent = None;
                    self.battle_log_index = 0;
                }
            }
        });

        ui.add_space(10.0);

        // Hiển thị diễn biến trận đấu (Live Combat Log)
        if let Some(res) = &self.battle_result {
            ui.group(|ui| {
                let win = res.winner_id == self.profile.id;
                let outcome_text = if win { "🏆 CHIẾN THẮNG QUANG VINH!" } else { "💀 THẤT BẠI CẦN CỐ GẮNG HỌC TẬP THÊM!" };
                let outcome_color = if win { egui::Color32::GREEN } else { egui::Color32::RED };

                ui.vertical_centered(|ui| {
                    ui.heading(egui::RichText::new(outcome_text).color(outcome_color).size(24.0));
                    ui.label(format!("Tổng số hiệp: {} | Chiến Lực: Bạn {} vs Đối thủ {}", res.total_rounds, res.p1_combat_power, res.p2_combat_power));
                });

                ui.separator();
                ui.label("📜 Chiến Báo Chi Tiết Từng Hiệp (Combat Logs):");

                egui::ScrollArea::vertical().max_height(280.0).show(ui, |ui| {
                    for log in &res.logs {
                        let is_me = log.attacker_name == self.profile.username;
                        let text_color = if is_me { egui::Color32::LIGHT_BLUE } else { egui::Color32::KHAKI };

                        ui.horizontal(|ui| {
                            ui.label(format!("Hiệp {}:", log.round));
                            ui.colored_label(text_color, format!("[{}]", log.attacker_name));
                            ui.label("dùng");
                            ui.colored_label(egui::Color32::from_rgb(255, 160, 50), format!("[{}]", log.action_name));
                            ui.colored_label(egui::Color32::RED, format!("-{} HP{}", log.damage, if log.is_crit { " (BẠO KÍCH!)" } else { "" }));
                            ui.label(format!("(Máu còn lại: {})", log.defender_hp_remaining));
                        });
                        ui.label(egui::RichText::new(format!("   ↳ {}", log.description)).weak());
                        ui.add_space(2.0);
                    }
                });
            });
        }
    }

    /// TAB 4: BẢNG PHONG THẦN (UNIFIED LEADERBOARD DỰA TRÊN CHIẾN LỰC)
    fn render_leaderboard_tab(&mut self, ui: &mut egui::Ui) {
        ui.heading("🏆 BẢNG PHONG THẦN (LIÊN SERVER RANKING)");
        ui.label("Bảng xếp hạng hợp nhất cả hai đạo lộ: Ngự Thú Tu Tiên và Cổ Sư Luyện Cổ, xếp theo TỔNG CHIẾN LỰC & ELO.");
        ui.separator();

        ui.horizontal(|ui| {
            if ui.button("🔄 Cập Nhật Bảng Xếp Hạng").clicked() {
                let _ = self.net.tx.send(WsMessage::RequestLeaderboard);
                self.set_toast("Đã gửi yêu cầu làm mới bảng xếp hạng...");
            }
        });

        ui.add_space(10.0);

        egui::ScrollArea::vertical().show(ui, |ui| {
            egui::Grid::new("leaderboard_grid")
                .striped(true)
                .min_col_width(70.0)
                .show(ui, |ui| {
                    ui.strong("Hạng");
                    ui.strong("Đạo Hiệu");
                    ui.strong("Phái");
                    ui.strong("Cảnh Giới");
                    ui.strong("Chiến Lực 🗡️");
                    ui.strong("ELO 🏆");
                    ui.strong("Thắng/Thua");
                    ui.strong("Streak 🔥");
                    ui.end_row();

                    for entry in &self.leaderboard {
                        let rank_color = match entry.rank {
                            1 => egui::Color32::from_rgb(255, 215, 0),
                            2 => egui::Color32::from_rgb(200, 200, 200),
                            3 => egui::Color32::from_rgb(205, 127, 50),
                            _ => egui::Color32::WHITE,
                        };

                        ui.colored_label(rank_color, format!("#{}", entry.rank));

                        let is_me = entry.username == self.profile.username;
                        if is_me {
                            ui.colored_label(egui::Color32::GREEN, format!("{} (Bạn)", entry.username));
                        } else {
                            ui.label(&entry.username);
                        }

                        let f_color = match entry.faction {
                            Faction::NguThu => egui::Color32::LIGHT_BLUE,
                            Faction::CoSu => egui::Color32::from_rgb(255, 120, 120),
                        };
                        ui.colored_label(f_color, entry.faction.display_name());

                        ui.label(&entry.realm_name);
                        ui.colored_label(egui::Color32::from_rgb(255, 215, 0), entry.combat_power.to_string());
                        ui.label(entry.elo_rating.to_string());
                        ui.label(format!("{}/{}", entry.win_loss.0, entry.win_loss.1));
                        ui.label(format!("{} ngày", entry.streak_days));
                        ui.end_row();
                    }
                });
        });
    }

    /// TAB 5: TÚI ĐỒ & THỨC ĂN CỔ
    fn render_inventory_tab(&mut self, ui: &mut egui::Ui) {
        ui.heading("🎒 TÚI TRỮ VẬT & NGUYÊN LIỆU POMODORO");
        ui.label("Tất cả vật phẩm và thức ăn Cổ trùng đều thu được sau mỗi phiên học tập tập trung.");
        ui.separator();

        ui.horizontal(|ui| {
            ui.label(egui::RichText::new(format!("💎 Linh Thạch: {}", self.profile.inventory.linh_thach)).color(egui::Color32::LIGHT_BLUE));
            ui.separator();
            ui.label(egui::RichText::new(format!("🪙 Nguyên Thạch: {}", self.profile.inventory.nguyen_thach)).color(egui::Color32::KHAKI));
        });

        ui.add_space(10.0);
        ui.heading("🌿 Thức Ăn Đặc Thù Cho Cổ Trùng (Dùng Để Tiến Hóa):");

        egui::Grid::new("food_inventory_grid")
            .striped(true)
            .min_col_width(120.0)
            .show(ui, |ui| {
                ui.strong("Tên Món Ăn");
                ui.strong("Số Lượng");
                ui.strong("Dành Cho Cổ Nào");
                ui.end_row();

                ui.label("🍃 Nguyệt Lan Diệp");
                ui.label(self.profile.inventory.food_nguyet_lan.to_string());
                ui.label("Nguyệt Quang Cổ, Nguyệt Mang Cổ");
                ui.end_row();

                ui.label("🍶 Thanh Trúc Tửu");
                ui.label(self.profile.inventory.food_thanh_truc.to_string());
                ui.label("Tửu Trùng, Túy Tiên Cổ");
                ui.end_row();

                ui.label("🥩 Hắc Trư Nhục");
                ui.label(self.profile.inventory.food_hac_tru.to_string());
                ui.label("Thiết Bì Cổ, Đồng Cốt Cổ");
                ui.end_row();

                ui.label("🍯 Bách Hoa Mật");
                ui.label(self.profile.inventory.food_bach_hoa.to_string());
                ui.label("Hoa Ngọc Cổ, Điệp Cổ");
                ui.end_row();

                ui.label("☠️ Thiên Niên Độc Thảo");
                ui.label(self.profile.inventory.food_thien_nien_doc.to_string());
                ui.label("Tiểu Xà Cổ, Bích Độc Cổ");
                ui.end_row();
            });
    }
}
