use serde::{Deserialize, Serialize};
use uuid::Uuid;

/// Phái / Đạo Lộ Tu Luyện
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum Faction {
    /// Chính Đạo - Ngự Thú Tu Tiên (Đồng hành với Linh Thú)
    NguThu,
    /// Kỳ Đạo / Cổ Đạo - Cổ Sư (Luyện Cổ, Dưỡng Cổ, Sát Chiêu)
    CoSu,
}

impl Faction {
    pub fn display_name(&self) -> &'static str {
        match self {
            Faction::NguThu => "Ngự Thú Tu Tiên",
            Faction::CoSu => "Cổ Sư Luyện Cổ",
        }
    }
}

/// Hệ Ngũ Hành & Dị Biến
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum Element {
    Kim,
    Moc,
    Thuy,
    Hoa,
    Tho,
    Loi,
    Phong,
    Doc,
}

impl Element {
    pub fn name(&self) -> &'static str {
        match self {
            Element::Kim => "Kim",
            Element::Moc => "Mộc",
            Element::Thuy => "Thủy",
            Element::Hoa => "Hỏa",
            Element::Tho => "Thổ",
            Element::Loi => "Lôi",
            Element::Phong => "Phong",
            Element::Doc => "Độc",
        }
    }
}

/// Giai đoạn của Trúc Cơ
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum TrucCoStage {
    SoKy,
    TrungKy,
    HauKy,
    VienMan,
}

/// Giai đoạn của Kết Đan (Kim Đan)
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum KetDanStage {
    HaPham,
    TrungPham,
    ThuongPham,
    CuuChuyenVienMan,
}

/// Cảnh giới Tu Tiên Chính Thống (Ngự Thú)
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum CultivationRealm {
    PhamNhan,
    LuyenKhi(u8), // Tầng 1 đến 10
    TrucCo(TrucCoStage),
    KetDan(KetDanStage),
    NguyenAnh,
}

impl CultivationRealm {
    pub fn display_name(&self) -> String {
        match self {
            CultivationRealm::PhamNhan => "Phàm Nhân".to_string(),
            CultivationRealm::LuyenKhi(lvl) => format!("Luyện Khí Tầng {}", lvl),
            CultivationRealm::TrucCo(st) => match st {
                TrucCoStage::SoKy => "Trúc Cơ (Sơ Kỳ)".to_string(),
                TrucCoStage::TrungKy => "Trúc Cơ (Trung Kỳ)".to_string(),
                TrucCoStage::HauKy => "Trúc Cơ (Hậu Kỳ)".to_string(),
                TrucCoStage::VienMan => "Trúc Cơ (Viên Mãn)".to_string(),
            },
            CultivationRealm::KetDan(st) => match st {
                KetDanStage::HaPham => "Kim Đan (Hạ Phẩm)".to_string(),
                KetDanStage::TrungPham => "Kim Đan (Trung Phẩm)".to_string(),
                KetDanStage::ThuongPham => "Kim Đan (Thượng Phẩm)".to_string(),
                KetDanStage::CuuChuyenVienMan => "Cửu Chuyển Kim Đan (Viên Mãn)".to_string(),
            },
            CultivationRealm::NguyenAnh => "Nguyên Anh Kỳ".to_string(),
        }
    }

    /// Giới hạn số lượng linh thú có thể nuôi cùng lúc:
    /// Luyện khí nuôi 1, Trúc cơ nuôi 2, Kết đan nuôi 3
    pub fn max_pet_slots(&self) -> usize {
        match self {
            CultivationRealm::PhamNhan => 0,
            CultivationRealm::LuyenKhi(_) => 1,
            CultivationRealm::TrucCo(_) => 2,
            CultivationRealm::KetDan(_) | CultivationRealm::NguyenAnh => 3,
        }
    }

    pub fn realm_rank_value(&self) -> u32 {
        match self {
            CultivationRealm::PhamNhan => 0,
            CultivationRealm::LuyenKhi(lvl) => *lvl as u32,
            CultivationRealm::TrucCo(st) => 10 + match st {
                TrucCoStage::SoKy => 1,
                TrucCoStage::TrungKy => 2,
                TrucCoStage::HauKy => 3,
                TrucCoStage::VienMan => 4,
            },
            CultivationRealm::KetDan(st) => 20 + match st {
                KetDanStage::HaPham => 1,
                KetDanStage::TrungPham => 2,
                KetDanStage::ThuongPham => 3,
                KetDanStage::CuuChuyenVienMan => 4,
            },
            CultivationRealm::NguyenAnh => 30,
        }
    }
}

/// Cảnh giới Cổ Sư (Cổ Chân Nhân: 1-5 Phàm Cổ, 6-9 Tiên Cổ)
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum GuMasterStage {
    SoGiai,
    TrungGiai,
    CaoGiai,
    DinhPhong,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum GuMasterRealm {
    PhamNhan,
    NhatChuyen(GuMasterStage), // Thanh Đồng chân nguyên
    NhiChuyen(GuMasterStage),  // Xích Thiết chân nguyên
    TamChuyen(GuMasterStage),  // Bạch Ngân chân nguyên
    TuChuyen(GuMasterStage),   // Hoàng Kim chân nguyên
    NguChuyen(GuMasterStage),  // Tử Tinh chân nguyên (Phàm Cổ đỉnh phong)
    LucChuyen,                 // Tiên Cổ (Thanh Đề tiên nguyên)
    ThatChuyen,                // Tiên Cổ (Hồng Tảo tiên nguyên)
    BatChuyen,                 // Tiên Cổ (Bạch Lệ tiên nguyên)
    CuuChuyen,                 // Tôn Giả Tiên Cổ (Hoàng Hạnh tiên nguyên)
}

impl GuMasterRealm {
    pub fn display_name(&self) -> String {
        let fmt_stage = |name: &str, st: &GuMasterStage| match st {
            GuMasterStage::SoGiai => format!("{} Sơ Giai", name),
            GuMasterStage::TrungGiai => format!("{} Trung Giai", name),
            GuMasterStage::CaoGiai => format!("{} Cao Giai", name),
            GuMasterStage::DinhPhong => format!("{} Đỉnh Phong", name),
        };
        match self {
            GuMasterRealm::PhamNhan => "Phàm Nhân".to_string(),
            GuMasterRealm::NhatChuyen(st) => fmt_stage("Nhất Chuyển (Thanh Đồng)", st),
            GuMasterRealm::NhiChuyen(st) => fmt_stage("Nhị Chuyển (Xích Thiết)", st),
            GuMasterRealm::TamChuyen(st) => fmt_stage("Tam Chuyển (Bạch Ngân)", st),
            GuMasterRealm::TuChuyen(st) => fmt_stage("Tứ Chuyển (Hoàng Kim)", st),
            GuMasterRealm::NguChuyen(st) => fmt_stage("Ngũ Chuyển (Tử Tinh)", st),
            GuMasterRealm::LucChuyen => "Lục Chuyển Cổ Tiên (Thanh Đề)".to_string(),
            GuMasterRealm::ThatChuyen => "Thất Chuyển Cổ Tiên (Hồng Tảo)".to_string(),
            GuMasterRealm::BatChuyen => "Bát Chuyển Cổ Tiên (Bạch Lệ)".to_string(),
            GuMasterRealm::CuuChuyen => "Cửu Chuyển Tôn Giả (Hoàng Hạnh)".to_string(),
        }
    }

    pub fn max_gu_slots(&self) -> usize {
        match self {
            GuMasterRealm::PhamNhan => 0,
            GuMasterRealm::NhatChuyen(_) => 2,
            GuMasterRealm::NhiChuyen(_) => 3,
            GuMasterRealm::TamChuyen(_) => 4,
            GuMasterRealm::TuChuyen(_) => 5,
            GuMasterRealm::NguChuyen(_) => 6,
            GuMasterRealm::LucChuyen
            | GuMasterRealm::ThatChuyen
            | GuMasterRealm::BatChuyen
            | GuMasterRealm::CuuChuyen => 8,
        }
    }

    pub fn realm_rank_value(&self) -> u32 {
        let stage_offset = |st: &GuMasterStage| match st {
            GuMasterStage::SoGiai => 1,
            GuMasterStage::TrungGiai => 2,
            GuMasterStage::CaoGiai => 3,
            GuMasterStage::DinhPhong => 4,
        };
        match self {
            GuMasterRealm::PhamNhan => 0,
            GuMasterRealm::NhatChuyen(st) => stage_offset(st),
            GuMasterRealm::NhiChuyen(st) => 4 + stage_offset(st),
            GuMasterRealm::TamChuyen(st) => 8 + stage_offset(st),
            GuMasterRealm::TuChuyen(st) => 12 + stage_offset(st),
            GuMasterRealm::NguChuyen(st) => 16 + stage_offset(st),
            GuMasterRealm::LucChuyen => 22,
            GuMasterRealm::ThatChuyen => 25,
            GuMasterRealm::BatChuyen => 28,
            GuMasterRealm::CuuChuyen => 32,
        }
    }
}

/// Giai đoạn tiến hóa của Linh Thú
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PetTier {
    AuThu,       // Ấu Thú (Lv 1 - 10)
    ThieuNien,   // Thiếu Niên (Lv 11 - 25)
    TruongThanh, // Trưởng Thành (Lv 26 - 40)
    HoaHinh,     // Hóa Hình Thần Thú (Lv 41+)
}

impl PetTier {
    pub fn display_name(&self) -> &'static str {
        match self {
            PetTier::AuThu => "Ấu Thú",
            PetTier::ThieuNien => "Thiếu Niên Kỳ",
            PetTier::TruongThanh => "Trưởng Thành Kỳ",
            PetTier::HoaHinh => "Hóa Hình Thần Thú",
        }
    }
}

/// Linh Thú Đồng Hành (Ngự Thú Sư)
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LinhThu {
    pub id: Uuid,
    pub name: String,
    pub species: String,
    pub element: Element,
    pub tier: PetTier,
    pub level: u32,
    pub exp: u32,
    pub max_exp: u32,
    // Chỉ số chiến đấu
    pub hp: i32,
    pub max_hp: i32,
    pub atk: i32,
    pub def: i32,
    pub spd: i32,
    pub skill_name: String,
    pub skill_description: String,
}

impl LinhThu {
    pub fn new(species: &str, element: Element) -> Self {
        let (base_hp, base_atk, base_def, base_spd, skill_name, skill_desc) = match species {
            "Tiểu Hỏa Hồ" => (120, 35, 15, 25, "Liệt Hỏa Liêu Nguyên", "Phun hỏa diễm gây sát thương thiêu đốt"),
            "Tiểu Thanh Long" => (150, 30, 25, 20, "Long Uy Chấn Nhiếp", "Uy áp giảm công đối phương và hồi phục"),
            "Cửu Vĩ Linh Miêu" => (100, 40, 12, 32, "Huyễn Ảnh Bộ", "Tốc độ cực nhanh né tránh và bạo kích"),
            "Huyền Quy" => (180, 20, 35, 10, "Băng Tinh Huyền Thuẫn", "Tạo khiên băng hấp thụ sát thương"),
            _ => (120, 28, 20, 20, "Linh Khí Xung Kích", "Đòn đánh linh khí cơ bản"),
        };

        Self {
            id: Uuid::new_v4(),
            name: species.to_string(),
            species: species.to_string(),
            element,
            tier: PetTier::AuThu,
            level: 1,
            exp: 0,
            max_exp: 100,
            hp: base_hp,
            max_hp: base_hp,
            atk: base_atk,
            def: base_def,
            spd: base_spd,
            skill_name: skill_name.to_string(),
            skill_description: skill_desc.to_string(),
        }
    }

    pub fn gain_exp(&mut self, amount: u32) -> bool {
        self.exp += amount;
        let mut leveled_up = false;
        while self.exp >= self.max_exp {
            self.exp -= self.max_exp;
            self.level += 1;
            self.max_exp = (self.max_exp as f32 * 1.25) as u32;
            self.max_hp += 20;
            self.hp = self.max_hp;
            self.atk += 6;
            self.def += 4;
            self.spd += 2;
            leveled_up = true;

            // Kiểm tra thăng giai đoạn
            if self.level >= 35 {
                self.tier = PetTier::HoaHinh;
            } else if self.level >= 20 {
                self.tier = PetTier::TruongThanh;
            } else if self.level >= 10 {
                self.tier = PetTier::ThieuNien;
            }
        }
        leveled_up
    }

    pub fn combat_power(&self) -> u32 {
        (self.max_hp as u32 / 2) + (self.atk as u32 * 3) + (self.def as u32 * 2) + (self.spd as u32 * 2)
    }
}

/// Vai trò của Cổ Trùng trong chiến đấu
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum GuRole {
    TanCong,  // Sát thương bộc phát
    PhongThu, // Tạo giáp, kháng sát thương
    ThanPhap, // Tăng tốc độ, né đòn
    TriLieu,  // Hồi phục sinh lực
    DocSat,   // Rút máu theo lượt
    HoTro,    // Tăng chân nguyên, buff
}

impl GuRole {
    pub fn display_name(&self) -> &'static str {
        match self {
            GuRole::TanCong => "Tấn Công",
            GuRole::PhongThu => "Phòng Thủ",
            GuRole::ThanPhap => "Thân Pháp",
            GuRole::TriLieu => "Trị Liệu",
            GuRole::DocSat => "Độc Sát",
            GuRole::HoTro => "Hỗ Trợ",
        }
    }
}

/// Loại Thức Ăn Cổ Trùng Yêu Thích (được nhận từ các phiên học Pomodoro)
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum GuFavoriteFood {
    NguyetLanDiep, // Lá nguyệt lan (Thức ăn của Nguyệt Quang Cổ)
    ThanhTrucTuu,  // Rượu trúc thanh (Thức ăn của Tửu Trùng)
    HacTruNhuc,    // Thịt lợn rừng vằn đen (Thức ăn của Thiết Bì Cổ)
    BachHoaMat,    // Mật hoa bách thảo (Thức ăn của Hoa Ngọc Cổ)
    HoangKimDiep,  // Lá vàng kim (Thức ăn của Toàn Lực Dĩ Phó Cổ)
    LacPhachThuy,  // Nước núi Lạc Phách (Thức ăn của Xuân Thu Thiền)
    ThienNienDoc,  // Độc dược ngàn năm (Thức ăn của Huyết Tích Cổ / Bích Độc Cổ)
}

impl GuFavoriteFood {
    pub fn display_name(&self) -> &'static str {
        match self {
            GuFavoriteFood::NguyetLanDiep => "Nguyệt Lan Diệp (Lá Hoa Lan Ánh Trăng)",
            GuFavoriteFood::ThanhTrucTuu => "Thanh Trúc Tửu (Rượu Trúc Tinh Khiết)",
            GuFavoriteFood::HacTruNhuc => "Hắc Trư Nhục (Thịt Heo Rừng Vằn Đen)",
            GuFavoriteFood::BachHoaMat => "Bách Hoa Mật (Mật Hoa Trăm Loài)",
            GuFavoriteFood::HoangKimDiep => "Hoàng Kim Diệp (Lá Cây Vàng Ròng)",
            GuFavoriteFood::LacPhachThuy => "Lạc Phách Sơn Tuyền (Nước Suối Núi Lạc Phách)",
            GuFavoriteFood::ThienNienDoc => "Thiên Niên Độc Thảo (Cỏ Độc Ngàn Năm)",
        }
    }
}

/// Cổ Trùng (Cổ Sư)
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CoTrung {
    pub id: Uuid,
    pub name: String,
    pub chuyen: u8, // 1 -> 5: Phàm Cổ; 6 -> 9: Tiên Cổ
    pub role: GuRole,
    pub hp_bonus: i32,
    pub atk_bonus: i32,
    pub def_bonus: i32,
    pub spd_bonus: i32,
    pub skill_name: String,
    pub skill_description: String,

    // CƠ CHẾ TIẾN HÓA ĂN THỨC ĂN YÊU THÍCH
    pub favorite_food: GuFavoriteFood,
    pub current_food_eaten: u32,
    pub food_needed_for_evolution: u32,
    pub is_dormant: bool, // Nếu không cho ăn, Cổ ngủ đông (không chết, chỉ tạm khóa)
}

impl CoTrung {
    pub fn new_starter(name: &str) -> Self {
        match name {
            "Nguyệt Quang Cổ" => Self {
                id: Uuid::new_v4(),
                name: "Nguyệt Quang Cổ".to_string(),
                chuyen: 1,
                role: GuRole::TanCong,
                hp_bonus: 30,
                atk_bonus: 25,
                def_bonus: 5,
                spd_bonus: 10,
                skill_name: "Nguyệt Nhận".to_string(),
                skill_description: "Phóng ra lưỡi đao ánh trăng sắc bén xuyên thấu giáp".to_string(),
                favorite_food: GuFavoriteFood::NguyetLanDiep,
                current_food_eaten: 0,
                food_needed_for_evolution: 3, // Cần 3 lá Nguyệt Lan Diệp từ 3 phiên học bài
                is_dormant: false,
            },
            "Thiết Bì Cổ" => Self {
                id: Uuid::new_v4(),
                name: "Thiết Bì Cổ".to_string(),
                chuyen: 1,
                role: GuRole::PhongThu,
                hp_bonus: 80,
                atk_bonus: 5,
                def_bonus: 28,
                spd_bonus: 0,
                skill_name: "Thiết Giáp Thân".to_string(),
                skill_description: "Biến da thịt thành sắt thép cứng cáp giảm 35% sát thương".to_string(),
                favorite_food: GuFavoriteFood::HacTruNhuc,
                current_food_eaten: 0,
                food_needed_for_evolution: 3,
                is_dormant: false,
            },
            "Tửu Trùng" => Self {
                id: Uuid::new_v4(),
                name: "Tửu Trùng".to_string(),
                chuyen: 1,
                role: GuRole::HoTro,
                hp_bonus: 40,
                atk_bonus: 15,
                def_bonus: 10,
                spd_bonus: 8,
                skill_name: "Đề Thuần Chân Nguyên".to_string(),
                skill_description: "Lọc tinh khiết chân nguyên, tăng 30% uy lực mọi chiêu thức".to_string(),
                favorite_food: GuFavoriteFood::ThanhTrucTuu,
                current_food_eaten: 0,
                food_needed_for_evolution: 4,
                is_dormant: false,
            },
            _ => Self {
                id: Uuid::new_v4(),
                name: "Tiểu Xà Cổ".to_string(),
                chuyen: 1,
                role: GuRole::DocSat,
                hp_bonus: 25,
                atk_bonus: 20,
                def_bonus: 5,
                spd_bonus: 12,
                skill_name: "Độc Nha Kích".to_string(),
                skill_description: "Gây sát thương độc tố duy trì 3 lượt".to_string(),
                favorite_food: GuFavoriteFood::ThienNienDoc,
                current_food_eaten: 0,
                food_needed_for_evolution: 3,
                is_dormant: false,
            },
        }
    }

    /// Cho Cổ ăn thức ăn yêu thích (từ giờ học Pomodoro)
    pub fn feed(&mut self, food: &GuFavoriteFood, amount: u32) -> Result<String, String> {
        if &self.favorite_food != food {
            return Err(format!("{} chỉ ăn {}, không ăn {}!", self.name, self.favorite_food.display_name(), food.display_name()));
        }
        self.current_food_eaten += amount;
        self.is_dormant = false;

        let msg = format!("Đã cho {} ăn {} {}. ({}/{})", self.name, amount, food.display_name(), self.current_food_eaten, self.food_needed_for_evolution);
        Ok(msg)
    }

    /// Kiểm tra và tiến hóa Cổ sau khi ăn no thức ăn yêu thích
    pub fn can_evolve(&self) -> bool {
        self.current_food_eaten >= self.food_needed_for_evolution && self.chuyen < 9
    }

    pub fn evolve(&mut self) -> Result<String, String> {
        if !self.can_evolve() {
            return Err(format!("Chưa đủ thức ăn yêu thích để tiến hóa ({}/{})!", self.current_food_eaten, self.food_needed_for_evolution));
        }

        self.current_food_eaten = 0;
        self.chuyen += 1;
        self.food_needed_for_evolution = (self.food_needed_for_evolution as f32 * 1.8) as u32 + 2;

        // Cập nhật tên và chỉ số theo chuyển
        let old_name = self.name.clone();
        if self.name.contains("Nguyệt Quang") {
            if self.chuyen == 2 {
                self.name = "Nguyệt Mang Cổ (Nhị Chuyển)".to_string();
                self.atk_bonus += 30;
                self.hp_bonus += 40;
            } else if self.chuyen == 3 {
                self.name = "Nguyệt Nhận Cổ (Tam Chuyển)".to_string();
                self.atk_bonus += 55;
            } else if self.chuyen >= 6 {
                self.name = "Nguyệt Hoa Tiên Cổ (Lục Chuyển)".to_string();
                self.atk_bonus += 200;
            }
        } else if self.name.contains("Thiết Bì") {
            if self.chuyen == 2 {
                self.name = "Đồng Cốt Cổ (Nhị Chuyển)".to_string();
                self.def_bonus += 35;
                self.hp_bonus += 100;
            } else if self.chuyen == 3 {
                self.name = "Kim Cương Bì Cổ (Tam Chuyển)".to_string();
                self.def_bonus += 65;
            }
        } else {
            self.name = format!("{} (Chuyển {})", self.name.split('(').next().unwrap_or(&self.name).trim(), self.chuyen);
            self.atk_bonus += 25 * self.chuyen as i32;
            self.def_bonus += 18 * self.chuyen as i32;
            self.hp_bonus += 50 * self.chuyen as i32;
        }

        Ok(format!("Tuyệt hảo! {} đã ăn no thức ăn yêu thích và tiến hóa thành {}!", old_name, self.name))
    }

    pub fn combat_power(&self) -> u32 {
        if self.is_dormant {
            return 0; // Ngủ đông không cộng chiến lực
        }
        (self.hp_bonus.max(0) as u32 / 2)
            + (self.atk_bonus.max(0) as u32 * 3)
            + (self.def_bonus.max(0) as u32 * 2)
            + (self.spd_bonus.max(0) as u32 * 2)
            + (self.chuyen as u32 * 50)
    }
}

/// Kho đồ của người chơi
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct Inventory {
    pub linh_thach: u32,   // Tiền tệ Ngự Thú
    pub nguyen_thach: u32, // Tiền tệ Cổ Sư

    // Các món thức ăn Cổ trùng tích lũy từ phiên học
    pub food_nguyet_lan: u32,
    pub food_thanh_truc: u32,
    pub food_hac_tru: u32,
    pub food_bach_hoa: u32,
    pub food_hoang_kim: u32,
    pub food_lac_phach: u32,
    pub food_thien_nien_doc: u32,

    // Đan dược
    pub truc_co_dan: u32,
    pub kim_dan_dan: u32,
}

/// Hồ sơ người chơi (Player Profile)
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlayerProfile {
    pub id: Uuid,
    pub username: String,
    pub faction: Faction,
    pub nguthu_realm: CultivationRealm,
    pub cosu_realm: GuMasterRealm,
    pub tu_vi_exp: u32,
    pub tu_vi_max: u32,

    // Danh sách thú hoặc cổ
    pub active_pets: Vec<LinhThu>, // Max 1, 2, hoặc 3 tùy cảnh giới
    pub active_gus: Vec<CoTrung>,  // Max theo Chuyển của Cổ Sư

    pub inventory: Inventory,

    // Chỉ số học tập Pomodoro
    pub total_focus_minutes: u32,
    pub current_streak_days: u32,
    pub focus_sessions_completed: u32,

    // Đấu trường Luận Đạo (PvP)
    pub elo_rating: u32,
    pub win_count: u32,
    pub loss_count: u32,
}

impl PlayerProfile {
    pub fn new_default(username: &str, faction: Faction) -> Self {
        let mut profile = Self {
            id: Uuid::new_v4(),
            username: username.to_string(),
            faction,
            nguthu_realm: CultivationRealm::LuyenKhi(1),
            cosu_realm: GuMasterRealm::NhatChuyen(GuMasterStage::SoGiai),
            tu_vi_exp: 0,
            tu_vi_max: 100,
            active_pets: Vec::new(),
            active_gus: Vec::new(),
            inventory: Inventory {
                linh_thach: 100,
                nguyen_thach: 100,
                food_nguyet_lan: 5,
                food_thanh_truc: 3,
                food_hac_tru: 3,
                food_bach_hoa: 2,
                food_hoang_kim: 0,
                food_lac_phach: 0,
                food_thien_nien_doc: 2,
                truc_co_dan: 0,
                kim_dan_dan: 0,
            },
            total_focus_minutes: 0,
            current_streak_days: 1,
            focus_sessions_completed: 0,
            elo_rating: 1000,
            win_count: 0,
            loss_count: 0,
        };

        match faction {
            Faction::NguThu => {
                profile.active_pets.push(LinhThu::new("Tiểu Hỏa Hồ", Element::Hoa));
            }
            Faction::CoSu => {
                profile.active_gus.push(CoTrung::new_starter("Nguyệt Quang Cổ"));
                profile.active_gus.push(CoTrung::new_starter("Thiết Bì Cổ"));
            }
        }

        profile
    }

    /// Tính tổng CHIẾN LỰC (Combat Power) để xếp hạng trên Bảng Phong Thần
    pub fn calculate_combat_power(&self) -> u32 {
        let realm_base = match self.faction {
            Faction::NguThu => self.nguthu_realm.realm_rank_value() * 150 + 500,
            Faction::CoSu => self.cosu_realm.realm_rank_value() * 150 + 500,
        };

        let companion_power: u32 = match self.faction {
            Faction::NguThu => self.active_pets.iter().map(|p| p.combat_power()).sum(),
            Faction::CoSu => self.active_gus.iter().map(|g| g.combat_power()).sum(),
        };

        let streak_bonus = self.current_streak_days * 20;

        realm_base + companion_power + streak_bonus
    }

    pub fn realm_display(&self) -> String {
        match self.faction {
            Faction::NguThu => self.nguthu_realm.display_name(),
            Faction::CoSu => self.cosu_realm.display_name(),
        }
    }
}

/// Dữ liệu một mục trên Bảng Xếp Hạng (Ranking Leaderboard)
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LeaderboardEntry {
    pub rank: u32,
    pub player_id: Uuid,
    pub username: String,
    pub faction: Faction,
    pub realm_name: String,
    pub combat_power: u32,
    pub elo_rating: u32,
    pub win_loss: (u32, u32),
    pub streak_days: u32,
}

/// Trạng thái AI Camera Detection (Chống Brainrot)
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum AiFocusStatus {
    /// Đang tập trung cao độ (Khuôn mặt hướng vào bàn học/máy tính, không có điện thoại)
    NhapDinh,
    /// Mắt nhìn lung tung, mất tập trung
    TamThanBatDinh,
    /// Bị AI phát hiện đang lướt điện thoại (BRAINROT CẢNH BÁO)
    TamMaXamNhap,
    /// Rời khỏi bàn học
    LyKhaiViTri,
}

impl AiFocusStatus {
    pub fn status_text(&self) -> &'static str {
        match self {
            AiFocusStatus::NhapDinh => "🟢 [NHẬP ĐỊNH] Tâm thần hợp nhất, linh khí dâng trào!",
            AiFocusStatus::TamThanBatDinh => "🟡 [BẤT ĐỊNH] Đạo hữu đang lơ đãng, hãy định thần!",
            AiFocusStatus::TamMaXamNhap => "🔴 [TÂM MA XÂM NHẬP] Phát hiện điện thoại! Nguy cơ tẩu hỏa nhập ma!",
            AiFocusStatus::LyKhaiViTri => "⚪ [RỜI VỊ TRÍ] Đạo hữu đã rời khỏi động phủ.",
        }
    }
}
