use crate::models::{Faction, GuRole, PlayerProfile};
use rand::{thread_rng, Rng};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CombatLogEntry {
    pub round: u32,
    pub attacker_name: String,
    pub defender_name: String,
    pub action_name: String,
    pub damage: i32,
    pub is_crit: bool,
    pub description: String,
    pub defender_hp_remaining: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CombatResult {
    pub winner_id: uuid::Uuid,
    pub winner_name: String,
    pub total_rounds: u32,
    pub logs: Vec<CombatLogEntry>,
    pub p1_combat_power: u32,
    pub p2_combat_power: u32,
    pub elo_change: i32,
}

/// Mô phỏng trận đấu 1v1 giữa 2 người chơi (Bất đối xứng: Ngự Thú vs Cổ Sư hoặc cùng hệ phái)
pub fn simulate_battle(p1: &PlayerProfile, p2: &PlayerProfile) -> CombatResult {
    let mut rng = thread_rng();
    let mut logs = Vec::new();

    let p1_cp = p1.calculate_combat_power();
    let p2_cp = p2.calculate_combat_power();

    // Khởi tạo thực thể chiến đấu
    // Phe Ngự Thú có máu cơ bản + máu các linh thú
    let mut p1_hp = match p1.faction {
        Faction::NguThu => {
            let pet_hp_sum: i32 = p1.active_pets.iter().map(|p| p.max_hp).sum();
            200 + pet_hp_sum
        }
        Faction::CoSu => {
            let gu_hp_sum: i32 = p1.active_gus.iter().map(|g| g.hp_bonus).sum();
            250 + gu_hp_sum
        }
    };

    let mut p2_hp = match p2.faction {
        Faction::NguThu => {
            let pet_hp_sum: i32 = p2.active_pets.iter().map(|p| p.max_hp).sum();
            200 + pet_hp_sum
        }
        Faction::CoSu => {
            let gu_hp_sum: i32 = p2.active_gus.iter().map(|g| g.hp_bonus).sum();
            250 + gu_hp_sum
        }
    };

    let mut round = 1;
    let max_rounds = 25;

    while p1_hp > 0 && p2_hp > 0 && round <= max_rounds {
        // Lượt của Người chơi 1
        let (action_name, raw_dmg, desc) = execute_turn(p1, round, &mut rng);
        let is_crit = rng.gen_bool(0.18);
        let final_dmg = if is_crit { (raw_dmg as f32 * 1.5) as i32 } else { raw_dmg };
        p2_hp = (p2_hp - final_dmg).max(0);

        logs.push(CombatLogEntry {
            round,
            attacker_name: p1.username.clone(),
            defender_name: p2.username.clone(),
            action_name,
            damage: final_dmg,
            is_crit,
            description: desc,
            defender_hp_remaining: p2_hp,
        });

        if p2_hp == 0 {
            break;
        }

        // Lượt của Người chơi 2
        let (action_name_2, raw_dmg_2, desc_2) = execute_turn(p2, round, &mut rng);
        let is_crit_2 = rng.gen_bool(0.18);
        let final_dmg_2 = if is_crit_2 { (raw_dmg_2 as f32 * 1.5) as i32 } else { raw_dmg_2 };
        p1_hp = (p1_hp - final_dmg_2).max(0);

        logs.push(CombatLogEntry {
            round,
            attacker_name: p2.username.clone(),
            defender_name: p1.username.clone(),
            action_name: action_name_2,
            damage: final_dmg_2,
            is_crit: is_crit_2,
            description: desc_2,
            defender_hp_remaining: p1_hp,
        });

        round += 1;
    }

    let winner_is_p1 = if p1_hp > 0 && p2_hp == 0 {
        true
    } else if p2_hp > 0 && p1_hp == 0 {
        false
    } else {
        // Hết hiệp tính theo tỷ lệ máu còn lại
        p1_hp >= p2_hp
    };

    let (winner_id, winner_name) = if winner_is_p1 {
        (p1.id, p1.username.clone())
    } else {
        (p2.id, p2.username.clone())
    };

    CombatResult {
        winner_id,
        winner_name,
        total_rounds: round.min(max_rounds),
        logs,
        p1_combat_power: p1_cp,
        p2_combat_power: p2_cp,
        elo_change: 25,
    }
}

fn execute_turn<R: Rng>(player: &PlayerProfile, round: u32, rng: &mut R) -> (String, i32, String) {
    match player.faction {
        Faction::NguThu => {
            if !player.active_pets.is_empty() {
                // Chọn một linh thú ngẫu nhiên hoặc theo hiệp để xuất chiêu
                let pet_idx = (round as usize - 1) % player.active_pets.len();
                let pet = &player.active_pets[pet_idx];
                let base_dmg = pet.atk + rng.gen_range(5..=15);

                if round % 3 == 0 {
                    // Tuyệt kỹ linh thú
                    let skill_dmg = (base_dmg as f32 * 1.6) as i32;
                    (
                        pet.skill_name.clone(),
                        skill_dmg,
                        format!("Linh thú [{}] kích hoạt tuyệt kỹ [{}]: {}", pet.name, pet.skill_name, pet.skill_description),
                    )
                } else {
                    (
                        "Linh Khí Trảo".to_string(),
                        base_dmg,
                        format!("Linh thú [{}] lao lên tung móng vuốt linh khí áp chế đối thủ!", pet.name),
                    )
                }
            } else {
                ("Chân Khí Chưởng".to_string(), 25 + rng.gen_range(1..=10), "Chủ nhân tung chưởng pháp cơ bản".to_string())
            }
        }
        Faction::CoSu => {
            if !player.active_gus.is_empty() {
                // Kiểm tra có kích hoạt SÁT CHIÊU (Combo Gu) không
                if round % 2 == 0 && player.active_gus.len() >= 2 {
                    let total_atk: i32 = player.active_gus.iter().map(|g| g.atk_bonus).sum();
                    let combo_dmg = (total_atk as f32 * 1.5) as i32 + rng.gen_range(15..=30);
                    (
                        "SÁT CHIÊU: Nguyệt Lạc Thiềm Ảnh".to_string(),
                        combo_dmg,
                        format!("Cổ Sư kết hợp đa trùng Cổ vận chuyển chân nguyên, bộc phát sát chiêu kinh thiên động địa!"),
                    )
                } else {
                    // Chọn 1 Cổ tấn công hoặc độc sát
                    let attack_gu = player.active_gus.iter().find(|g| g.role == GuRole::TanCong || g.role == GuRole::DocSat).unwrap_or(&player.active_gus[0]);
                    let dmg = attack_gu.atk_bonus + 30 + rng.gen_range(5..=15);
                    (
                        attack_gu.skill_name.clone(),
                        dmg,
                        format!("Cổ Sư kích hoạt [{}]: {}", attack_gu.name, attack_gu.skill_description),
                    )
                }
            } else {
                ("Thanh Đồng Quyền".to_string(), 25 + rng.gen_range(1..=10), "Vận chân nguyên cận chiến".to_string())
            }
        }
    }
}
