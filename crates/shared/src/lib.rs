pub mod ai_detection;
pub mod combat;
pub mod models;

use models::{LeaderboardEntry, PlayerProfile};
use serde::{Deserialize, Serialize};

/// Thông điệp WebSocket giữa Client và Cloud Server (PvP & Đồng bộ dữ liệu)
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type", content = "payload")]
pub enum WsMessage {
    // Client -> Server
    RegisterOrLogin {
        profile: PlayerProfile,
    },
    QueueMatchmaking {
        player_id: uuid::Uuid,
    },
    CancelMatchmaking {
        player_id: uuid::Uuid,
    },
    RequestLeaderboard,

    // Server -> Client
    LoginSuccess {
        profile: PlayerProfile,
    },
    MatchFound {
        match_id: uuid::Uuid,
        opponent: PlayerProfile,
    },
    BattleResult {
        result: combat::CombatResult,
        new_elo: u32,
    },
    LeaderboardData {
        entries: Vec<LeaderboardEntry>,
    },
    ErrorMessage {
        message: String,
    },
}

#[cfg(test)]
mod tests {
    use super::*;
    use models::*;

    #[test]
    fn test_pet_slots_progression() {
        assert_eq!(CultivationRealm::LuyenKhi(1).max_pet_slots(), 1);
        assert_eq!(CultivationRealm::LuyenKhi(10).max_pet_slots(), 1);
        assert_eq!(CultivationRealm::TrucCo(TrucCoStage::SoKy).max_pet_slots(), 2);
        assert_eq!(CultivationRealm::TrucCo(TrucCoStage::VienMan).max_pet_slots(), 2);
        assert_eq!(CultivationRealm::KetDan(KetDanStage::HaPham).max_pet_slots(), 3);
        assert_eq!(CultivationRealm::KetDan(KetDanStage::CuuChuyenVienMan).max_pet_slots(), 3);
    }

    #[test]
    fn test_gu_evolution_with_favorite_food() {
        let mut gu = CoTrung::new_starter("Nguyệt Quang Cổ");
        assert_eq!(gu.chuyen, 1);
        assert_eq!(gu.favorite_food, GuFavoriteFood::NguyetLanDiep);

        // Ăn sai thức ăn -> báo lỗi
        let wrong_feed = gu.feed(&GuFavoriteFood::HacTruNhuc, 1);
        assert!(wrong_feed.is_err());

        // Ăn đúng thức ăn yêu thích (Nguyệt Lan Diệp)
        assert!(gu.feed(&GuFavoriteFood::NguyetLanDiep, 2).is_ok());
        assert!(!gu.can_evolve());

        assert!(gu.feed(&GuFavoriteFood::NguyetLanDiep, 1).is_ok());
        assert!(gu.can_evolve());

        // Tiến hóa thành Nguyệt Mang Cổ (Nhị Chuyển)
        let evolve_res = gu.evolve();
        assert!(evolve_res.is_ok());
        assert_eq!(gu.chuyen, 2);
        assert!(gu.name.contains("Nguyệt Mang Cổ"));
    }

    #[test]
    fn test_asymmetric_battle_simulation() {
        let p1 = PlayerProfile::new_default("Bạch Y Kiếm Tu", Faction::NguThu);
        let p2 = PlayerProfile::new_default("Hắc Bào Cổ Sư", Faction::CoSu);

        let res = combat::simulate_battle(&p1, &p2);
        assert!(res.total_rounds > 0);
        assert!(!res.logs.is_empty());
        assert!(res.winner_id == p1.id || res.winner_id == p2.id);
    }
}
