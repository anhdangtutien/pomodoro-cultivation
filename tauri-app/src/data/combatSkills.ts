export type PassiveEffectType =
  | 'lifesteal'
  | 'crit_master'
  | 'armor_pierce'
  | 'thorns'
  | 'regen'
  | 'rage_boost'
  | 'poison_master'
  | 'berserk';

export type ActiveSkillEffect =
  | 'damage'
  | 'pierce'
  | 'lifesteal'
  | 'poison'
  | 'shield_strike'
  | 'team_heal';

export interface UnitSkillKit {
  basicName: string;
  basicDesc: string;
  skillName: string;
  skillDesc: string;
  skillMult: number;
  skillEffect: ActiveSkillEffect;
  ultName: string;
  ultDesc: string;
  ultMult: number;
  ultIsAoe: boolean;
  ultEffect: ActiveSkillEffect;
  passiveName: string;
  passiveDesc: string;
  passiveType: PassiveEffectType;
}

const GU_KITS: Array<{ match: string; kit: UnitSkillKit }> = [
  // ==================== 3 CỔ TRÙNG UR CHÍ TÔN — SIÊU KỸ NĂNG ĐẶC BIỆT ====================
  {
    match: 'túc mệnh',
    kit: {
      basicName: 'Tơ Mệnh Trảm',
      basicDesc: '115% ATK tơ đỏ trói mệnh • Tích +40 Nộ',
      skillName: 'Thiên Mệnh Trói Buộc',
      skillDesc: '185% ATK • Xuyên 100% giáp địch bằng sợi tơ nhân quả',
      skillMult: 1.85,
      skillEffect: 'pierce',
      ultName: 'Thiên Mệnh Đoạn Tuyệt',
      ultDesc: '285% ATK toàn sân • Giáng lưới tơ đỏ cắt đứt thiên mệnh xuyên giáp tuyệt đối',
      ultMult: 2.85,
      ultIsAoe: true,
      ultEffect: 'pierce',
      passiveName: 'Sợi Tơ Thiên Đạo (UR)',
      passiveDesc: 'Tăng +30% Bạo Kích & +35% sát thương Bạo Kích, xuyên thấu mọi phòng ngự.',
      passiveType: 'crit_master',
    },
  },
  {
    match: 'hỗn độn',
    kit: {
      basicName: 'Hỗn Độn Đế Quyền',
      basicDesc: '115% ATK uy áp thái cổ • Tích +40 Nộ',
      skillName: 'Hắc Động Thôn Phệ',
      skillDesc: '195% ATK • Triệu hồi hố đen xuyên giáp nghiền nát địch',
      skillMult: 1.95,
      skillEffect: 'pierce',
      ultName: 'Hỗn Độn Đế Uy • Diệt Thế',
      ultDesc: '310% ATK toàn sân • Siêu tân tinh Hỗn Độn hủy diệt + hút 35% sinh lực',
      ultMult: 3.1,
      ultIsAoe: true,
      ultEffect: 'lifesteal',
      passiveName: 'Đế Hoàng Hỗn Độn (UR)',
      passiveDesc: 'Sinh lực càng thấp sát thương càng bùng nổ (tối đa +60% ATK) & miễn nhiễu loạn.',
      passiveType: 'berserk',
    },
  },
  {
    match: 'luân hồi',
    kit: {
      basicName: 'Luân Hồi Thời Tiễn',
      basicDesc: '115% ATK xoay vòng thời gian • Tích +40 Nộ',
      skillName: 'Nghịch Chuyển Sinh Tử',
      skillDesc: '175% ATK • Tạo hộ thuẫn Luân Hồi & hút 40% sinh lực',
      skillMult: 1.75,
      skillEffect: 'shield_strike',
      ultName: 'Lục Đạo Luân Hồi • Nghịch Thời',
      ultDesc: '275% ATK toàn sân • Xoay bánh xe Lục Đạo hồi 30% HP toàn đội hình',
      ultMult: 2.75,
      ultIsAoe: true,
      ultEffect: 'team_heal',
      passiveName: 'Bất Tử Luân Hồi (UR)',
      passiveDesc: 'Khởi đầu có sẵn +55 Nộ & mỗi lượt hành động tích thêm +20 Nộ.',
      passiveType: 'rage_boost',
    },
  },
  {
    match: 'xuân thu thiền',
    kit: {
      basicName: 'Quang Âm Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Thời Gian Gia Tốc',
      skillDesc: '150% ATK xuyên giáp • Hồi 20% HP cho bản thân',
      skillMult: 1.5,
      skillEffect: 'lifesteal',
      ultName: 'Quang Âm Nghịch Chuyển',
      ultDesc: '220% ATK đánh lan toàn sân • Hồi 20% HP toàn đội',
      ultMult: 2.2,
      ultIsAoe: true,
      ultEffect: 'team_heal',
      passiveName: 'Dòng Chảy Quang Âm',
      passiveDesc: 'Khởi đầu trận có sẵn +50 Nộ & mỗi lượt hành động tích thêm +15 Nộ.',
      passiveType: 'rage_boost',
    },
  },
  {
    match: 'toàn lực dĩ phó',
    kit: {
      basicName: 'Mãnh Thú Quyền',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Lực Đạo Xung Kích',
      skillDesc: '165% ATK • Xuyên 50% phòng ngự địch',
      skillMult: 1.65,
      skillEffect: 'pierce',
      ultName: 'Thú Hư Ảnh Bạo Phát',
      ultDesc: '260% ATK đơn mục tiêu • Xuyên giáp bạo sát cực đại',
      ultMult: 2.6,
      ultIsAoe: false,
      ultEffect: 'pierce',
      passiveName: 'Chiến Ý Bất Khuất',
      passiveDesc: 'HP càng thấp sát thương càng tăng (tối đa +45% ATK).',
      passiveType: 'berserk',
    },
  },
  {
    match: 'băng phách',
    kit: {
      basicName: 'Hàn Băng Châm',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Băng Giáp Phản Chấn',
      skillDesc: '140% ATK • Tạo khiên bằng 22% Max HP',
      skillMult: 1.4,
      skillEffect: 'shield_strike',
      ultName: 'Bắc Minh Băng Phong',
      ultDesc: '205% ATK toàn sân • Tạo khiên lớn hộ thể',
      ultMult: 2.05,
      ultIsAoe: true,
      ultEffect: 'shield_strike',
      passiveName: 'Hàn Cốt Phản Thương',
      passiveDesc: 'Khởi đầu nhận khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'hồng liên huyết lệ',
    kit: {
      basicName: 'Huyết Tiễn',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Huyết Lệ Thôn Phệ',
      skillDesc: '155% ATK • Hút 40% sát thương chuyển thành HP',
      skillMult: 1.55,
      skillEffect: 'lifesteal',
      ultName: 'Huyết Hải Vô Biên',
      ultDesc: '215% ATK toàn sân • Hút 35% tổng sát thương hồi máu',
      ultMult: 2.15,
      ultIsAoe: true,
      ultEffect: 'lifesteal',
      passiveName: 'Huyết Hải Hấp Tinh',
      passiveDesc: 'Mọi đòn đánh tự động hút 22% sát thương thành sinh lực.',
      passiveType: 'lifesteal',
    },
  },
  {
    match: 'hư không mộng điệp',
    kit: {
      basicName: 'Mộng Cảnh Trảm',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Nhập Mộng Diệt Hồn',
      skillDesc: '160% ATK • Xuyên 50% giáp đánh thẳng thần thức',
      skillMult: 1.6,
      skillEffect: 'pierce',
      ultName: 'Hư Không Đại Mộng',
      ultDesc: '225% ATK toàn sân • Xuyên giáp & tỉ lệ bạo kích cao',
      ultMult: 2.25,
      ultIsAoe: true,
      ultEffect: 'pierce',
      passiveName: 'Ảo Mộng Chí Mạng',
      passiveDesc: 'Tăng +25% tỉ lệ Bạo Kích và +25% sát thương Bạo Kích.',
      passiveType: 'crit_master',
    },
  },
  {
    match: 'nguyệt',
    kit: {
      basicName: 'Nguyệt Quang Nhận',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Nguyệt Nhận Phá Giáp',
      skillDesc: '160% ATK • Chém lưỡi trăng xuyên 50% phòng ngự',
      skillMult: 1.6,
      skillEffect: 'pierce',
      ultName: 'Huyết Nguyệt Liên Trảm',
      ultDesc: '215% ATK đánh lan toàn sân • Xuyên giáp cực mạnh',
      ultMult: 2.15,
      ultIsAoe: true,
      ultEffect: 'pierce',
      passiveName: 'Hàn Nguyệt Sắc Bén',
      passiveDesc: 'Mọi đòn tấn công bỏ qua 40% phòng ngự của mục tiêu.',
      passiveType: 'armor_pierce',
    },
  },
  {
    match: 'tửu trùng',
    kit: {
      basicName: 'Chân Nguyên Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Đề Thuần Chân Nguyên',
      skillDesc: '145% ATK • Hồi 18% HP cho đồng đội yếu máu nhất',
      skillMult: 1.45,
      skillEffect: 'team_heal',
      ultName: 'Tửu Hương Cửu Chuyển',
      ultDesc: '200% ATK toàn sân • Hồi sinh lực cho cả đội hình',
      ultMult: 2.0,
      ultIsAoe: true,
      ultEffect: 'team_heal',
      passiveName: 'Tinh Lọc Chân Nguyên',
      passiveDesc: 'Khởi đầu có sẵn +50 Nộ & tăng tốc độ tích Nộ mỗi lượt.',
      passiveType: 'rage_boost',
    },
  },
  {
    match: 'độc xà',
    kit: {
      basicName: 'Độc Nha Cắn Xé',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Vạn Độc Thực Tâm',
      skillDesc: '145% ATK • Gắn Độc rút máu chuẩn 2 lượt liên tiếp',
      skillMult: 1.45,
      skillEffect: 'poison',
      ultName: 'Bích Độc Thiên La',
      ultDesc: '205% ATK toàn sân • Gắn Độc lên toàn bộ phe địch',
      ultMult: 2.05,
      ultIsAoe: true,
      ultEffect: 'poison',
      passiveName: 'Vạn Độc Thực Cốt',
      passiveDesc: 'Đòn đánh tự động gắn Độc gây sát thương chuẩn đầu lượt địch.',
      passiveType: 'poison_master',
    },
  },
  {
    match: 'bạch cốt',
    kit: {
      basicName: 'Cốt Mâu Đâm',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Cốt Giáp Bất Phá',
      skillDesc: '135% ATK • Dựng khiên xương bằng 25% Max HP',
      skillMult: 1.35,
      skillEffect: 'shield_strike',
      ultName: 'Vạn Cốt Trấn Ma',
      ultDesc: '195% ATK toàn sân • Tạo khiên xương kiên cố hộ thể',
      ultMult: 1.95,
      ultIsAoe: true,
      ultEffect: 'shield_strike',
      passiveName: 'Cốt Thuẫn Phản Chấn',
      passiveDesc: 'Khởi đầu có khiên 20% HP & phản 25% sát thương khi chịu đòn.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'ám ảnh',
    kit: {
      basicName: 'Ảnh Nhận Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Ảnh Bộ Ám Sát',
      skillDesc: '165% ATK • Tỉ lệ bạo kích cao, đánh hiểm yếu',
      skillMult: 1.65,
      skillEffect: 'pierce',
      ultName: 'Bách Ảnh Tuyệt Mệnh',
      ultDesc: '245% ATK đơn mục tiêu • Kết liễu Boss cực mạnh',
      ultMult: 2.45,
      ultIsAoe: false,
      ultEffect: 'pierce',
      passiveName: 'Ẩn Thân Chí Mạng',
      passiveDesc: 'Tăng +25% tỉ lệ Bạo Kích và +25% sát thương Bạo Kích.',
      passiveType: 'crit_master',
    },
  },
  {
    match: 'thanh liên',
    kit: {
      basicName: 'Liên Diệp Trảm',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Thanh Liên Dưỡng Hồn',
      skillDesc: '130% ATK • Hồi 22% HP cho đồng đội yếu máu nhất',
      skillMult: 1.3,
      skillEffect: 'team_heal',
      ultName: 'Cửu Phẩm Thanh Liên',
      ultDesc: '190% ATK toàn sân • Hồi 25% Max HP cho toàn đội',
      ultMult: 1.9,
      ultIsAoe: true,
      ultEffect: 'team_heal',
      passiveName: 'Sinh Cơ Bất Tuyệt',
      passiveDesc: 'Đầu mỗi lượt tự động hồi 8% Max HP cho bản thân.',
      passiveType: 'regen',
    },
  },
  {
    match: 'thiết bì',
    kit: {
      basicName: 'Thiết Quyền Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Thiết Bì Hộ Thể',
      skillDesc: '135% ATK • Tạo khiên sắt bằng 24% Max HP',
      skillMult: 1.35,
      skillEffect: 'shield_strike',
      ultName: 'Kim Cương Bất Hoại',
      ultDesc: '195% ATK toàn sân • Nhận khiên siêu dày',
      ultMult: 1.95,
      ultIsAoe: true,
      ultEffect: 'shield_strike',
      passiveName: 'Giáp Sắt Phản Đòn',
      passiveDesc: 'Khởi đầu nhận khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
];

const PET_KITS: Array<{ match: string; kit: UnitSkillKit }> = [
  // ==================== 3 LINH THÚ UR CHÍ TÔN — SIÊU KỸ NĂNG ĐẶC BIỆT ====================
  {
    match: 'tổ long',
    kit: {
      basicName: 'Tổ Long Lôi Trảo',
      basicDesc: '115% ATK Huyết Kim Thần Lôi • Tích +40 Nộ',
      skillName: 'Hồng Hoang Long Uy',
      skillDesc: '190% ATK • Xuyên 100% phòng ngự bằng lôi trụ thái cổ',
      skillMult: 1.9,
      skillEffect: 'pierce',
      ultName: 'Tổ Long Đế Kiếp • Phá Thiên',
      ultDesc: '305% ATK toàn sân • Giáng song trụ Huyết Kim Thần Lôi hủy diệt xuyên giáp tuyệt đối',
      ultMult: 3.05,
      ultIsAoe: true,
      ultEffect: 'pierce',
      passiveName: 'Thủy Tổ Long Hoàng (UR)',
      passiveDesc: 'Tăng +30% Bạo Kích & +35% sát thương Bạo Kích, uy áp xuyên giáp mọi kẻ thù.',
      passiveType: 'crit_master',
    },
  },
  {
    match: 'phượng hoàng',
    kit: {
      basicName: 'Cửu Vĩ Phượng Viêm',
      basicDesc: '115% ATK lửa Niết Bàn • Tích +40 Nộ',
      skillName: 'Phượng Dực Phần Thiên',
      skillDesc: '195% ATK • Thiêu đốt chuẩn & hút 40% sinh lực hồi bản thân',
      skillMult: 1.95,
      skillEffect: 'lifesteal',
      ultName: 'Niết Bàn Phần Giới • Cửu Thiên',
      ultDesc: '315% ATK toàn sân • Bùng nổ Siêu Tân Tinh Phượng Hỏa + Hút 35% tổng sát thương',
      ultMult: 3.15,
      ultIsAoe: true,
      ultEffect: 'lifesteal',
      passiveName: 'Bất Tử Niết Bàn Hỏa (UR)',
      passiveDesc: 'HP càng thấp uy lực càng bùng nổ tối đa +60% ATK & tự hút sinh lực.',
      passiveType: 'berserk',
    },
  },
  {
    match: 'bạch trạch',
    kit: {
      basicName: 'Thiên Nhãn Tinh Mang',
      basicDesc: '115% ATK ánh sao Bát Quái • Tích +40 Nộ',
      skillName: 'Thiên Cơ Hộ Thể',
      skillDesc: '175% ATK • Tạo đại hộ thuẫn Bát Quái 28% Max HP',
      skillMult: 1.75,
      skillEffect: 'shield_strike',
      ultName: 'Bát Quái Thiên Cơ • Vạn Pháp Quy Tông',
      ultDesc: '275% ATK toàn sân • Xoay chuyển Bát Quái Tinh Trận hồi 30% HP toàn đội hình',
      ultMult: 2.75,
      ultIsAoe: true,
      ultEffect: 'team_heal',
      passiveName: 'Thông Hiểu Vạn Vật (UR)',
      passiveDesc: 'Khởi đầu trận có sẵn +55 Nộ & mỗi lượt hành động tích thêm +20 Nộ.',
      passiveType: 'rage_boost',
    },
  },
  {
    match: 'chu tước',
    kit: {
      basicName: 'Thánh Hỏa Vũ',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Phượng Hoàng Liệt Diễm',
      skillDesc: '160% ATK • Thiêu đốt kẻ địch gây sát thương chuẩn 2 lượt',
      skillMult: 1.6,
      skillEffect: 'poison',
      ultName: 'Niết Bàn Phần Thiên',
      ultDesc: '230% ATK toàn sân • Thiêu rụi toàn bộ đội hình địch',
      ultMult: 2.3,
      ultIsAoe: true,
      ultEffect: 'poison',
      passiveName: 'Bất Diệt Niết Bàn',
      passiveDesc: 'HP càng thấp uy lực hỏa diễm càng mạnh (tối đa +45% ATK).',
      passiveType: 'berserk',
    },
  },
  {
    match: 'thanh long',
    kit: {
      basicName: 'Long Trảo Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Long Uy Chấn Nhiếp',
      skillDesc: '155% ATK • Xuyên 50% giáp mục tiêu',
      skillMult: 1.55,
      skillEffect: 'pierce',
      ultName: 'Cửu Thiên Lôi Kiếp',
      ultDesc: '225% ATK toàn sân • Gọi thiên lôi giáng xuống toàn địch',
      ultMult: 2.25,
      ultIsAoe: true,
      ultEffect: 'pierce',
      passiveName: 'Thái Cổ Long Huyết',
      passiveDesc: 'Đầu mỗi lượt tự động hồi 8% Max HP nhờ huyết mạch Chân Long.',
      passiveType: 'regen',
    },
  },
  {
    match: 'thiên hồ',
    kit: {
      basicName: 'Hồ Hỏa Đạn',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Huyễn Mộng Trảm',
      skillDesc: '165% ATK • Đòn bạo kích xuyên thần thức',
      skillMult: 1.65,
      skillEffect: 'pierce',
      ultName: 'Huyễn Mộng Khuynh Thành',
      ultDesc: '225% ATK toàn sân • Bạo kích cực đại',
      ultMult: 2.25,
      ultIsAoe: true,
      ultEffect: 'damage',
      passiveName: 'Cửu Vĩ Mê Hồn',
      passiveDesc: 'Tăng +25% tỉ lệ Bạo Kích và +25% sát thương Bạo Kích.',
      passiveType: 'crit_master',
    },
  },
  {
    match: 'kỳ lân',
    kit: {
      basicName: 'Thánh Hỏa Đạp',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Thụy Thú Hộ Thể',
      skillDesc: '150% ATK • Tạo khiên thánh hỏa 24% Max HP',
      skillMult: 1.5,
      skillEffect: 'shield_strike',
      ultName: 'Thụy Thú Phần Nguyên',
      ultDesc: '215% ATK toàn sân • Vừa công phá vừa tạo khiên hộ thể',
      ultMult: 2.15,
      ultIsAoe: true,
      ultEffect: 'shield_strike',
      passiveName: 'Lân Giáp Phản Chấn',
      passiveDesc: 'Khởi đầu nhận khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'đại bằng',
    kit: {
      basicName: 'Kim Vũ Trảm',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Phá Không Kim Vũ',
      skillDesc: '170% ATK • Xuyên 50% phòng ngự kẻ địch',
      skillMult: 1.7,
      skillEffect: 'pierce',
      ultName: 'Vạn Lý Bằng Trình',
      ultDesc: '260% ATK đơn mục tiêu • Xé toạc phòng ngự Boss',
      ultMult: 2.6,
      ultIsAoe: false,
      ultEffect: 'pierce',
      passiveName: 'Kim Sí Phá Giáp',
      passiveDesc: 'Mọi đòn đánh bỏ qua 40% phòng ngự của mục tiêu.',
      passiveType: 'armor_pierce',
    },
  },
  {
    match: 'ứng long',
    kit: {
      basicName: 'Lôi Điện Trảo',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Tử Tiêu Lôi Trận',
      skillDesc: '160% ATK • Gây sát thương lôi đình sắc bén',
      skillMult: 1.6,
      skillEffect: 'pierce',
      ultName: 'Tử Tiêu Thần Lôi',
      ultDesc: '230% ATK toàn sân • Sấm tím diệt trừ toàn bộ tà ma',
      ultMult: 2.3,
      ultIsAoe: true,
      ultEffect: 'pierce',
      passiveName: 'Lôi Nguyên Tụ Hội',
      passiveDesc: 'Khởi đầu có sẵn +50 Nộ & tích thêm +15 Nộ mỗi lượt.',
      passiveType: 'rage_boost',
    },
  },
  {
    match: 'huyền quy',
    kit: {
      basicName: 'Hàn Băng Trùng Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Huyền Băng Bất Diệt',
      skillDesc: '135% ATK • Tạo giáp băng bằng 28% Max HP',
      skillMult: 1.35,
      skillEffect: 'shield_strike',
      ultName: 'Bắc Hải Băng Phong',
      ultDesc: '195% ATK toàn sân • Dựng giáp băng siêu bền',
      ultMult: 1.95,
      ultIsAoe: true,
      ultEffect: 'shield_strike',
      passiveName: 'Huyền Vũ Phản Thương',
      passiveDesc: 'Khởi đầu có khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'bạch hổ',
    kit: {
      basicName: 'Bạch Hổ Trảo',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Canh Kim Sát Trảo',
      skillDesc: '165% ATK • Xuyên 50% giáp đối thủ',
      skillMult: 1.65,
      skillEffect: 'pierce',
      ultName: 'Bạch Hổ Khiếu Thiên',
      ultDesc: '245% ATK đơn mục tiêu • Bạo sát chí mạng',
      ultMult: 2.45,
      ultIsAoe: false,
      ultEffect: 'pierce',
      passiveName: 'Canh Kim Sát Ý',
      passiveDesc: 'Mọi đòn tấn công bỏ qua 40% phòng ngự của đối thủ.',
      passiveType: 'armor_pierce',
    },
  },
  {
    match: 'hỏa hồ',
    kit: {
      basicName: 'Hỏa Cầu Thuật',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Liệt Hỏa Liêu Nguyên',
      skillDesc: '150% ATK • Thiêu đốt kẻ địch 2 lượt',
      skillMult: 1.5,
      skillEffect: 'poison',
      ultName: 'Hỏa Hồ Phần Thiên',
      ultDesc: '210% ATK toàn sân • Thiêu đốt toàn bộ địch',
      ultMult: 2.1,
      ultIsAoe: true,
      ultEffect: 'poison',
      passiveName: 'Linh Hỏa Cháy Bỏng',
      passiveDesc: 'Đòn đánh tự động gây Thiêu Đốt rút máu chuẩn đầu lượt địch.',
      passiveType: 'poison_master',
    },
  },
  {
    match: 'linh lộc',
    kit: {
      basicName: 'Mộc Linh Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Sinh Cơ Bồi Dưỡng',
      skillDesc: '130% ATK • Hồi 22% HP cho đồng đội thấp máu nhất',
      skillMult: 1.3,
      skillEffect: 'team_heal',
      ultName: 'Vạn Mộc Hồi Xuân',
      ultDesc: '190% ATK toàn sân • Hồi 25% HP cho toàn đội hình',
      ultMult: 1.9,
      ultIsAoe: true,
      ultEffect: 'team_heal',
      passiveName: 'Thảo Mộc Dưỡng Sinh',
      passiveDesc: 'Đầu mỗi lượt tự động hồi 8% Max HP cho bản thân.',
      passiveType: 'regen',
    },
  },
];

export function getUnitSkillKit(
  nameOrSpecies: string,
  faction: 'NguThu' | 'CoSu',
  fallbackSkillName?: string
): UnitSkillKit {
  const lower = nameOrSpecies.toLowerCase();
  const list = faction === 'CoSu' ? GU_KITS : PET_KITS;
  const found = list.find((item) => lower.includes(item.match));
  if (found) return found.kit;

  // Fallback chuẩn hệ phái nếu là loài phụ
  if (faction === 'CoSu') {
    return {
      basicName: 'Cổ Quang Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: fallbackSkillName || 'Cổ Thuật Phá Giáp',
      skillDesc: '155% ATK • Xuyên 50% phòng ngự mục tiêu',
      skillMult: 1.55,
      skillEffect: 'pierce',
      ultName: `${nameOrSpecies} Tuyệt Sát`,
      ultDesc: '215% ATK đánh lan toàn bộ đội hình địch',
      ultMult: 2.15,
      ultIsAoe: true,
      ultEffect: 'damage',
      passiveName: 'Cổ Lực Hấp Tinh',
      passiveDesc: 'Mọi đòn đánh tự động hút 20% sát thương thành HP.',
      passiveType: 'lifesteal',
    };
  }

  return {
    basicName: 'Linh Khí Trảm',
    basicDesc: '100% ATK • Tích +35 Nộ',
    skillName: fallbackSkillName || 'Linh Thú Xung Kích',
    skillDesc: '155% ATK • Tăng sát thương bạo kích',
    skillMult: 1.55,
    skillEffect: 'damage',
    ultName: `${nameOrSpecies} Thiên Phạt`,
    ultDesc: '215% ATK đánh lan toàn bộ đội hình địch',
    ultMult: 2.15,
    ultIsAoe: true,
    ultEffect: 'damage',
    passiveName: 'Linh Thú Hộ Chủ',
    passiveDesc: 'Tăng +25% tỉ lệ Bạo Kích và +25% sát thương Bạo Kích.',
    passiveType: 'crit_master',
  };
}

export type VfxTheme = 'fire' | 'lightning' | 'ice' | 'blood' | 'time' | 'blade';

export function getUnitVfxTheme(nameOrSpecies: string, faction: 'NguThu' | 'CoSu'): VfxTheme {
  const lower = nameOrSpecies.toLowerCase();
  if (lower.includes('chu tước') || lower.includes('hỏa') || lower.includes('kỳ lân') || lower.includes('xích giao')) {
    return 'fire';
  }
  if (lower.includes('long') || lower.includes('lôi') || lower.includes('bằng')) {
    return 'lightning';
  }
  if (lower.includes('băng') || lower.includes('huyền quy') || lower.includes('loan') || lower.includes('bạch cốt')) {
    return 'ice';
  }
  if (lower.includes('huyết') || lower.includes('độc') || lower.includes('hồng liên')) {
    return 'blood';
  }
  if (lower.includes('xuân thu') || lower.includes('mộng') || lower.includes('thanh liên') || lower.includes('tửu') || lower.includes('lộc')) {
    return 'time';
  }
  return faction === 'CoSu' ? 'blood' : 'blade';
}

export interface TeamComboMove {
  name: string;
  subtitle: string;
  desc: string;
  mult: number;
  vfxTheme: VfxTheme;
  bonusEffect: 'poison_lifesteal' | 'pierce_rage' | 'team_shield' | 'massive_nuke';
  participantKeywords?: string[]; // Nếu có: chỉ những đơn vị khớp từ khóa mới tham gia đánh (VD: Song Cổ chỉ 2 con!)
  maxParticipants?: number;       // 2 cho Song Cổ, 3 cho Tam Cổ
}

/**
 * Xác định Sát Chiêu Hợp Kích (Cổ Trùng Combo) hoặc Trận Pháp Hợp Kích (Linh Thú) khi có >= 2 đơn vị ra sân
 */
export interface GuComboRecipe {
  id: string;
  tier: '3 Cổ' | '2 Cổ';
  requires: string;
  move: TeamComboMove;
  matches: (joined: string) => boolean;
}

export const GU_COMBO_RECIPES: GuComboRecipe[] = [
  // ==================== SÁT CHIÊU CHÍ TÔN UR (TAM CỔ & SONG CỔ) ====================
  {
    id: 'tam-ur-thien-menh-hon-don-luan-hoi',
    tier: '3 Cổ',
    requires: 'Túc Mệnh Tiên Cổ + Hỗn Độn Đế Hoàng + Vĩnh Hằng Luân Hồi',
    matches: (j) => j.includes('túc mệnh') && j.includes('hỗn độn') && j.includes('luân hồi'),
    move: {
      name: 'Tam Cổ UR: Hỗn Độn Túc Mệnh • Vĩnh Hằng Luân Hồi Trận',
      subtitle: 'Tiên Cổ Chí Tôn Sát Chiêu • Bộ 3 UR Huyền Thoại',
      desc: 'Tơ Mệnh trói sân + Hắc Động nghiền nát + Bánh Xe Lục Đạo xoay chuyển: 390% ATK xuyên giáp tuyệt đối + Hồi 30% HP toàn đội!',
      mult: 3.9,
      vfxTheme: 'blood',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['túc mệnh', 'hỗn độn', 'luân hồi'],
      maxParticipants: 3,
    },
  },
  // ==================== TAM CỔ LIÊN BẬC: UR + UR + SSR ====================
  {
    id: 'tam-ur2-ssr-tuc-menh-hon-don',
    tier: '3 Cổ',
    requires: 'Túc Mệnh (UR) + Hỗn Độn Đế Hoàng (UR) + Xuân Thu / Lôi Đình / Toàn Lực (SSR)',
    matches: (j) =>
      j.includes('túc mệnh') &&
      j.includes('hỗn độn') &&
      (j.includes('xuân thu') || j.includes('lôi đình') || j.includes('toàn lực')),
    move: {
      name: 'Tam Cổ UR²×SSR: Túc Mệnh Hỗn Độn Phá Thiên Trận',
      subtitle: 'Tam Cổ Liên Bậc 2 UR + 1 SSR • 300 Nộ',
      desc: 'Song UR kết hợp Tiên Phôi SSR xé toạc thương khung: 380% ATK xuyên giáp tuyệt đối + Hồi +35 Nộ!',
      mult: 3.8,
      vfxTheme: 'blood',
      bonusEffect: 'pierce_rage',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ur2-ssr-tuc-menh-luan-hoi',
    tier: '3 Cổ',
    requires: 'Túc Mệnh (UR) + Vĩnh Hằng Luân Hồi (UR) + Mộng Điệp / Băng Phách (SSR)',
    matches: (j) =>
      j.includes('túc mệnh') &&
      j.includes('luân hồi') &&
      (j.includes('mộng điệp') || j.includes('băng phách')),
    move: {
      name: 'Tam Cổ UR²×SSR: Thiên Mệnh Luân Hồi Mộng Giới Trận',
      subtitle: 'Tam Cổ Liên Bậc 2 UR + 1 SSR • 300 Nộ',
      desc: 'Đóng băng địch 1 lượt + 375% ATK toàn sân + Dựng Đại Hộ Thuẫn 35% Max HP cho cả đội!',
      mult: 3.75,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ur2-ssr-hon-don-luan-hoi',
    tier: '3 Cổ',
    requires: 'Hỗn Độn Đế Hoàng (UR) + Vĩnh Hằng Luân Hồi (UR) + Hồng Liên / Toàn Lực (SSR)',
    matches: (j) =>
      j.includes('hỗn độn') &&
      j.includes('luân hồi') &&
      (j.includes('hồng liên') || j.includes('huyết lệ') || j.includes('toàn lực')),
    move: {
      name: 'Tam Cổ UR²×SSR: Đế Hoàng Luân Hồi Huyết Sát Trận',
      subtitle: 'Tam Cổ Liên Bậc 2 UR + 1 SSR • 300 Nộ',
      desc: 'Hắc Động và Lục Đạo cuốn huyết hải: 380% ATK + Gắn Độc 3 lượt & Hút 35% sinh lực toàn đội!',
      mult: 3.8,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
      maxParticipants: 3,
    },
  },
  // ==================== TAM CỔ LIÊN BẬC: UR + SSR + SSR ====================
  {
    id: 'tam-ur-ssr-thien-menh-quang-am-mong',
    tier: '3 Cổ',
    requires: 'Túc Mệnh Tiên Cổ (UR) + Xuân Thu Thiền (SSR) + Hư Không Mộng Điệp (SSR)',
    matches: (j) =>
      j.includes('túc mệnh') &&
      j.includes('xuân thu') &&
      (j.includes('mộng điệp') || j.includes('hư không')),
    move: {
      name: 'Tam Cổ UR×SSR²: Thiên Mệnh Quang Âm Đại Mộng Trận',
      subtitle: 'Tam Cổ Liên Bậc UR + 2 SSR • 300 Nộ',
      desc: 'Cắt đứt nhân quả trong giấc mộng thời không: 365% ATK xuyên giáp + Hồi +35 Nộ toàn đội!',
      mult: 3.65,
      vfxTheme: 'time',
      bonusEffect: 'pierce_rage',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ur-ssr-hon-don-loi-toan-luc',
    tier: '3 Cổ',
    requires: 'Hỗn Độn Đế Hoàng (UR) + Toàn Lực Dĩ Phó (SSR) + Lôi Đình Diệt Hồn (SSR)',
    matches: (j) => j.includes('hỗn độn') && j.includes('toàn lực') && j.includes('lôi đình'),
    move: {
      name: 'Tam Cổ UR×SSR²: Hỗn Độn Lôi Đình Toàn Lực Diệt Thế',
      subtitle: 'Tam Cổ Liên Bậc UR + 2 SSR • 300 Nộ',
      desc: 'Hắc Động nuốt chửng lôi kiếp & mãnh thú hư ảnh: 370% ATK bạo sát hủy diệt toàn sân!',
      mult: 3.7,
      vfxTheme: 'lightning',
      bonusEffect: 'massive_nuke',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ur-ssr-luan-hoi-bang-huyet',
    tier: '3 Cổ',
    requires: 'Vĩnh Hằng Luân Hồi (UR) + Hồng Liên Huyết Lệ (SSR) + Băng Phách Tiên Cốt (SSR)',
    matches: (j) =>
      j.includes('luân hồi') &&
      (j.includes('hồng liên') || j.includes('huyết lệ')) &&
      j.includes('băng phách'),
    move: {
      name: 'Tam Cổ UR×SSR²: Luân Hồi Băng Huyết Bất Diệt Trận',
      subtitle: 'Tam Cổ Liên Bậc UR + 2 SSR • 300 Nộ',
      desc: 'Đóng băng địch 1 lượt + 355% ATK toàn sân + Gắn Độc 3 lượt & Hút 35% sinh lực!',
      mult: 3.55,
      vfxTheme: 'ice',
      bonusEffect: 'poison_lifesteal',
      maxParticipants: 3,
    },
  },
  // ==================== TAM CỔ LIÊN BẬC: SSR + SSR/SR + SSR/SR ====================
  {
    id: 'tam-ssr-quang-am-loi-nguyet',
    tier: '3 Cổ',
    requires: 'Xuân Thu Thiền (SSR) + Lôi Đình Diệt Hồn (SSR) + Nguyệt Mang / Nguyệt Quang',
    matches: (j) => j.includes('xuân thu') && j.includes('lôi đình') && j.includes('nguyệt'),
    move: {
      name: 'Tam Cổ SSR: Quang Âm Lôi Nguyệt Phá Thiên',
      subtitle: 'Tam Cổ Liên Bậc SSR + SSR/SR • 300 Nộ',
      desc: 'Thời gian gia tốc sấm sét & nguyệt nhận: 330% ATK xuyên giáp + Hồi +35 Nộ toàn đội!',
      mult: 3.3,
      vfxTheme: 'lightning',
      bonusEffect: 'pierce_rage',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ssr-huyet-mong-van-doc',
    tier: '3 Cổ',
    requires: 'Hồng Liên Huyết Lệ (SSR) + Hư Không Mộng Điệp (SSR) + Bích Độc Xà (SR)',
    matches: (j) =>
      (j.includes('hồng liên') || j.includes('huyết lệ')) &&
      j.includes('mộng điệp') &&
      j.includes('bích độc'),
    move: {
      name: 'Tam Cổ SSR: Huyết Mộng Vạn Độc Thực Hồn',
      subtitle: 'Tam Cổ Liên Bậc SSR + SSR/SR • 300 Nộ',
      desc: 'Đánh thẳng thần thức gây 325% ATK + Gắn Độc 3 lượt & Hút 35% sinh lực cả đội!',
      mult: 3.25,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ssr-bang-kim-tuyet-vuc',
    tier: '3 Cổ',
    requires: 'Băng Phách Tiên Cốt (SSR) + Kim Cang Bất Hoại (SR) + Hàn Sương Mị Điệp (SR)',
    matches: (j) => j.includes('băng phách') && j.includes('kim cang') && j.includes('mị điệp'),
    move: {
      name: 'Tam Cổ SSR: Băng Phách Kim Cang Tuyết Vực',
      subtitle: 'Tam Cổ Liên Bậc SSR + 2 SR • 300 Nộ',
      desc: 'Đóng băng toàn bộ phe địch 1 lượt + 315% ATK + Dựng Khiên 35% Max HP toàn đội!',
      mult: 3.15,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ssr-tuy-anh-toan-luc',
    tier: '3 Cổ',
    requires: 'Toàn Lực Dĩ Phó (SSR) + Ám Ảnh Độn (SR) + Tửu Trùng (SR)',
    matches: (j) => j.includes('toàn lực') && j.includes('ám ảnh') && j.includes('tửu'),
    move: {
      name: 'Tam Cổ SSR: Túy Ảnh Toàn Lực Tuyệt Sát',
      subtitle: 'Tam Cổ Liên Bậc SSR + 2 SR • 300 Nộ',
      desc: 'Tinh lọc chân nguyên tung đòn ám sát bạo phát 325% ATK xuyên giáp + Hồi +30 Nộ!',
      mult: 3.25,
      vfxTheme: 'blade',
      bonusEffect: 'pierce_rage',
      maxParticipants: 3,
    },
  },
  // ==================== TAM CỔ LIÊN BẬC: SR + SR/R + SR/R ====================
  {
    id: 'tam-sr-r-nguyet-phong-tuy-kiem',
    tier: '3 Cổ',
    requires: 'Nguyệt Mang/Quang (SR/R) + Tửu Trùng (SR) + Thanh Phong Dực / Kim Nhận (R)',
    matches: (j) =>
      j.includes('nguyệt') &&
      j.includes('tửu') &&
      (j.includes('thanh phong') || j.includes('kim nhận')),
    move: {
      name: 'Tam Cổ SR×R: Nguyệt Phong Túy Kiếm Trận',
      subtitle: 'Tam Cổ Liên Bậc SR + SR/R • 300 Nộ',
      desc: 'Gió trăng cuộn kiếm khí 290% ATK xuyên giáp toàn sân + Hồi +30 Nộ cho toàn đội!',
      mult: 2.9,
      vfxTheme: 'blade',
      bonusEffect: 'pierce_rage',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-sr-r-van-doc-xich-vu',
    tier: '3 Cổ',
    requires: 'Bích Độc Xà (SR) + Hắc Vụ Độc (R) + Tiểu Xà Độc / Xích Viêm (R)',
    matches: (j) =>
      j.includes('bích độc') &&
      j.includes('hắc vụ') &&
      (j.includes('tiểu xà') || j.includes('xích viêm')),
    move: {
      name: 'Tam Cổ SR×R: Vạn Độc Xích Vụ Độc Sát Trận',
      subtitle: 'Tam Cổ Liên Bậc SR + 2 R • 300 Nộ',
      desc: 'Sương độc lửa đỏ bao trùm 285% ATK + Gắn Độc 3 lượt & Hút 35% sinh lực!',
      mult: 2.85,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-sr-r-kim-cot-nham-thach',
    tier: '3 Cổ',
    requires: 'Kim Cang Bất Hoại (SR) + Bạch Cốt Thuẫn (SR) + Thạch Bì / Thiết Bì (R)',
    matches: (j) =>
      j.includes('kim cang') &&
      j.includes('bạch cốt') &&
      (j.includes('thạch bì') || j.includes('thiết bì')),
    move: {
      name: 'Tam Cổ SR×R: Kim Cốt Nham Thạch Bất Động Trận',
      subtitle: 'Tam Cổ Liên Bậc SR + SR + R • 300 Nộ',
      desc: 'Chấn động đại địa 280% ATK toàn sân + Dựng Đại Hộ Thuẫn 35% Max HP toàn đội!',
      mult: 2.8,
      vfxTheme: 'blade',
      bonusEffect: 'team_shield',
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-sr-r-bang-lien-thao-moc',
    tier: '3 Cổ',
    requires: 'Thanh Liên Hồi Xuân (SR) + Hàn Sương Mị Điệp (SR) + Băng Châm / Mộc Linh / Hoa Ngọc (R)',
    matches: (j) =>
      j.includes('thanh liên') &&
      j.includes('mị điệp') &&
      (j.includes('băng châm') || j.includes('mộc linh') || j.includes('hoa ngọc')),
    move: {
      name: 'Tam Cổ SR×R: Băng Liên Thảo Mộc Hồi Xuân Trận',
      subtitle: 'Tam Cổ Liên Bậc SR + SR + R • 300 Nộ',
      desc: 'Đóng băng địch 1 lượt + 280% ATK toàn sân + Dựng Khiên 35% Max HP bảo vệ đội hình!',
      mult: 2.8,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      maxParticipants: 3,
    },
  },
  {
    id: 'song-ur-tuc-menh-hon-don',
    tier: '2 Cổ',
    requires: 'Túc Mệnh Tiên Cổ + Hỗn Độn Đế Hoàng Cổ',
    matches: (j) => j.includes('túc mệnh') && j.includes('hỗn độn'),
    move: {
      name: 'Song Cổ UR: Túc Mệnh Hỗn Độn Diệt Đạo Trảm',
      subtitle: 'Song Cổ UR Chí Tôn • Chỉ 2 Cổ Trùng UR xuất kích',
      desc: 'Cắt đứt thiên mệnh rồi nuốt chửng bằng Hắc Động: 330% ATK xuyên giáp tuyệt đối + Phá Giáp!',
      mult: 3.3,
      vfxTheme: 'blood',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['túc mệnh', 'hỗn độn'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-tuc-menh-luan-hoi',
    tier: '2 Cổ',
    requires: 'Túc Mệnh Tiên Cổ + Vĩnh Hằng Luân Hồi Cổ',
    matches: (j) => j.includes('túc mệnh') && j.includes('luân hồi'),
    move: {
      name: 'Song Cổ UR: Nhân Quả Luân Hồi Nghịch Thiên Trận',
      subtitle: 'Song Cổ UR Chí Tôn • Chỉ 2 Cổ Trùng UR xuất kích',
      desc: 'Đảo ngược nhân quả toàn chiến trường: 315% ATK + Hồi 28% HP & Tạo Khiên toàn đội!',
      mult: 3.15,
      vfxTheme: 'time',
      bonusEffect: 'team_shield',
      participantKeywords: ['túc mệnh', 'luân hồi'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-hon-don-luan-hoi',
    tier: '2 Cổ',
    requires: 'Hỗn Độn Đế Hoàng Cổ + Vĩnh Hằng Luân Hồi Cổ',
    matches: (j) => j.includes('hỗn độn') && j.includes('luân hồi'),
    move: {
      name: 'Song Cổ UR: Đế Hoàng Luân Hồi Phá Giới Sát',
      subtitle: 'Song Cổ UR Chí Tôn • Chỉ 2 Cổ Trùng UR xuất kích',
      desc: 'Đế Uy nghiền ép kết hợp vòng xoáy Lục Đạo: 325% ATK + Hút 35% sinh lực & hồi +35 Nộ!',
      mult: 3.25,
      vfxTheme: 'blood',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['hỗn độn', 'luân hồi'],
      maxParticipants: 2,
    },
  },
  // ==================== COMBO LIÊN BẬC: UR PHỐI HỢP SSR ====================
  {
    id: 'song-ur-ssr-tuc-menh-xuan-thu',
    tier: '2 Cổ',
    requires: 'Túc Mệnh Tiên Cổ (UR) + Xuân Thu Thiền (SSR)',
    matches: (j) => j.includes('túc mệnh') && j.includes('xuân thu'),
    move: {
      name: 'Song Cổ UR×SSR: Thiên Mệnh Quang Âm Nghịch Chuyển',
      subtitle: 'Liên Bậc UR + SSR • 2 Cổ Trùng xuất kích',
      desc: 'Tơ Mệnh đan xen dòng thời gian: 320% ATK xuyên giáp + Hồi +35 Nộ toàn đội!',
      mult: 3.2,
      vfxTheme: 'time',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['túc mệnh', 'xuân thu'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-ssr-tuc-menh-mong-diep',
    tier: '2 Cổ',
    requires: 'Túc Mệnh Tiên Cổ (UR) + Hư Không Mộng Điệp (SSR)',
    matches: (j) => j.includes('túc mệnh') && (j.includes('mộng điệp') || j.includes('hư không')),
    move: {
      name: 'Song Cổ UR×SSR: Mệnh Tơ Đại Mộng Diệt Hồn',
      subtitle: 'Liên Bậc UR + SSR • 2 Cổ Trùng xuất kích',
      desc: 'Kéo thần thức địch vào lưới tơ mộng cảnh: 315% ATK xuyên giáp tuyệt đối!',
      mult: 3.15,
      vfxTheme: 'blood',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['túc mệnh', 'mộng điệp', 'hư không'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-ssr-hon-don-toan-luc',
    tier: '2 Cổ',
    requires: 'Hỗn Độn Đế Hoàng (UR) + Toàn Lực Dĩ Phó (SSR)',
    matches: (j) => j.includes('hỗn độn') && j.includes('toàn lực'),
    move: {
      name: 'Song Cổ UR×SSR: Hỗn Độn Bá Vương Toàn Lực Phá',
      subtitle: 'Liên Bậc UR + SSR • 2 Cổ Trùng xuất kích',
      desc: 'Hư ảnh mãnh thú cộng hưởng Hắc Động Hỗn Độn: 330% ATK bạo sát hủy diệt!',
      mult: 3.3,
      vfxTheme: 'blood',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['hỗn độn', 'toàn lực'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-ssr-hon-don-loi-dinh',
    tier: '2 Cổ',
    requires: 'Hỗn Độn Đế Hoàng (UR) + Lôi Đình Diệt Hồn (SSR)',
    matches: (j) => j.includes('hỗn độn') && j.includes('lôi đình'),
    move: {
      name: 'Song Cổ UR×SSR: Đế Hoàng Cửu Thiên Lôi Kiếp',
      subtitle: 'Liên Bậc UR + SSR • 2 Cổ Trùng xuất kích',
      desc: 'Lôi đình xé toạc Hắc Động Hỗn Độn: 325% ATK xuyên giáp + Hồi +30 Nộ!',
      mult: 3.25,
      vfxTheme: 'lightning',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['hỗn độn', 'lôi đình'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-ssr-luan-hoi-huyet-le',
    tier: '2 Cổ',
    requires: 'Vĩnh Hằng Luân Hồi (UR) + Hồng Liên Huyết Lệ (SSR)',
    matches: (j) => j.includes('luân hồi') && (j.includes('hồng liên') || j.includes('huyết lệ')),
    move: {
      name: 'Song Cổ UR×SSR: Huyết Hải Luân Hồi Bất Diệt',
      subtitle: 'Liên Bậc UR + SSR • 2 Cổ Trùng xuất kích',
      desc: 'Bánh xe Lục Đạo cuốn sóng huyết hải: 310% ATK + Độc 3 lượt + Hút 35% sinh lực!',
      mult: 3.1,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['luân hồi', 'hồng liên', 'huyết lệ'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-ssr-luan-hoi-bang-phach',
    tier: '2 Cổ',
    requires: 'Vĩnh Hằng Luân Hồi (UR) + Băng Phách Tiên Cốt (SSR)',
    matches: (j) => j.includes('luân hồi') && j.includes('băng phách'),
    move: {
      name: 'Song Cổ UR×SSR: Lục Đạo Băng Phong Thời Không',
      subtitle: 'Liên Bậc UR + SSR • 2 Cổ Trùng xuất kích',
      desc: 'Đóng băng địch 1 lượt + 305% ATK toàn sân + Dựng khiên 35% HP toàn đội!',
      mult: 3.05,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      participantKeywords: ['luân hồi', 'băng phách'],
      maxParticipants: 2,
    },
  },
  // ==================== COMBO LIÊN BẬC: SSR PHỐI HỢP SR / R ====================
  {
    id: 'song-ssr-r-loi-dinh-nguyet',
    tier: '2 Cổ',
    requires: 'Lôi Đình Diệt Hồn (SSR) + Nguyệt Quang / Nguyệt Mang (SR/R)',
    matches: (j) => j.includes('lôi đình') && j.includes('nguyệt'),
    move: {
      name: 'Song Cổ SSR×SR/R: Lôi Nguyệt Phá Không Trảm',
      subtitle: 'Liên Bậc SSR + SR/R • 2 Cổ Trùng xuất kích',
      desc: 'Lưỡi trăng dẫn sét tím: 285% ATK xuyên giáp + Hồi +30 Nộ toàn đội!',
      mult: 2.85,
      vfxTheme: 'lightning',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['lôi đình', 'nguyệt'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ssr-sr-mong-diep-bach-hoa',
    tier: '2 Cổ',
    requires: 'Hư Không Mộng Điệp (SSR) + Hàn Sương Mị Điệp (SR) / Hoa Ngọc (R)',
    matches: (j) => j.includes('mộng điệp') && (j.includes('mị điệp') || j.includes('hoa ngọc')),
    move: {
      name: 'Song Cổ SSR×SR/R: Bách Hoa Mộng Điệp Ảo Trận',
      subtitle: 'Liên Bậc SSR + SR/R • 2 Cổ Trùng xuất kích',
      desc: 'Cánh điệp ảo mộng bao phủ sân: 275% ATK + Dựng khiên 35% Max HP toàn đội!',
      mult: 2.75,
      vfxTheme: 'time',
      bonusEffect: 'team_shield',
      participantKeywords: ['mộng điệp', 'mị điệp', 'hoa ngọc'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ssr-r-huyet-xich-viem',
    tier: '2 Cổ',
    requires: 'Hồng Liên Huyết Lệ (SSR) + Xích Viêm Hỏa Cổ (R)',
    matches: (j) => (j.includes('hồng liên') || j.includes('huyết lệ')) && j.includes('xích viêm'),
    move: {
      name: 'Song Cổ SSR×R: Xích Huyết Phần Thiên Trận',
      subtitle: 'Liên Bậc SSR + R • 2 Cổ Trùng xuất kích',
      desc: 'Hỏa diễm thiêu đốt huyết hải: 270% ATK + Độc thiêu 3 lượt + Hút 35% HP!',
      mult: 2.7,
      vfxTheme: 'fire',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['hồng liên', 'huyết lệ', 'xích viêm'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ssr-r-toan-luc-hac-tru-kim-nhan',
    tier: '2 Cổ',
    requires: 'Toàn Lực Dĩ Phó (SSR) + Cường Lực Hắc Trư / Kim Nhận (R)',
    matches: (j) => j.includes('toàn lực') && (j.includes('hắc trư') || j.includes('kim nhận')),
    move: {
      name: 'Song Cổ SSR×R: Cuồng Lực Kim Trư Xung Kích',
      subtitle: 'Liên Bậc SSR + R • 2 Cổ Trùng xuất kích',
      desc: 'Cộng hưởng lực đạo phá giáp: 275% ATK xuyên giáp toàn sân!',
      mult: 2.75,
      vfxTheme: 'blade',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['toàn lực', 'hắc trư', 'kim nhận'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ssr-r-bang-phach-bang-cham',
    tier: '2 Cổ',
    requires: 'Băng Phách Tiên Cốt (SSR) + Băng Châm (R) / Hàn Sương Mị Điệp (SR)',
    matches: (j) => j.includes('băng phách') && (j.includes('băng châm') || j.includes('mị điệp')),
    move: {
      name: 'Song Cổ SSR×SR/R: Cực Hàn Băng Châm Bạo Tuyết',
      subtitle: 'Liên Bậc SSR + SR/R • 2 Cổ Trùng xuất kích',
      desc: 'Mưa kim băng đóng băng địch 1 lượt + 270% ATK + Khiên hộ thể!',
      mult: 2.7,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      participantKeywords: ['băng phách', 'băng châm', 'mị điệp'],
      maxParticipants: 2,
    },
  },
  // ==================== COMBO LIÊN BẬC: SR PHỐI HỢP R ====================
  {
    id: 'song-sr-r-kim-cang-thach-bi',
    tier: '2 Cổ',
    requires: 'Kim Cang Bất Hoại (SR) + Thạch Bì / Thiết Bì (R)',
    matches: (j) => j.includes('kim cang') && (j.includes('thạch bì') || j.includes('thiết bì')),
    move: {
      name: 'Song Cổ SR×R: Kim Cang Nham Thạch Bất Phá',
      subtitle: 'Liên Bậc SR + R • 2 Cổ Trùng xuất kích',
      desc: 'Dựng đại thuẫn kim thạch 35% Max HP toàn đội + 255% ATK phản chấn!',
      mult: 2.55,
      vfxTheme: 'blade',
      bonusEffect: 'team_shield',
      participantKeywords: ['kim cang', 'thạch bì', 'thiết bì'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-sr-r-thanh-lien-moc-linh',
    tier: '2 Cổ',
    requires: 'Thanh Liên Hồi Xuân (SR) + Mộc Linh Dưỡng / Hoa Ngọc (R)',
    matches: (j) => j.includes('thanh liên') && (j.includes('mộc linh') || j.includes('hoa ngọc')),
    move: {
      name: 'Song Cổ SR×R: Thanh Mộc Bách Hoa Hồi Sinh',
      subtitle: 'Liên Bậc SR + R • 2 Cổ Trùng xuất kích',
      desc: 'Linh khí thảo mộc tràn đầy: 250% ATK + Dựng khiên 35% Max HP toàn đội!',
      mult: 2.5,
      vfxTheme: 'time',
      bonusEffect: 'team_shield',
      participantKeywords: ['thanh liên', 'mộc linh', 'hoa ngọc'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-sr-r-doc-xa-hac-vu',
    tier: '2 Cổ',
    requires: 'Bích Độc Xà (SR) + Hắc Vụ Độc / Tiểu Xà Độc (R)',
    matches: (j) => j.includes('bích độc') && (j.includes('hắc vụ') || j.includes('tiểu xà')),
    move: {
      name: 'Song Cổ SR×R: Vạn Độc Hắc Vụ Thực Cốt',
      subtitle: 'Liên Bậc SR + R • 2 Cổ Trùng xuất kích',
      desc: 'Sương độc dày đặc gây 260% ATK + Gắn Độc 3 lượt + Hút 35% sinh lực!',
      mult: 2.6,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['bích độc', 'hắc vụ', 'tiểu xà'],
      maxParticipants: 2,
    },
  },
  {
    id: 'tam-thoi-khong-bang-nguyet',
    tier: '3 Cổ',
    requires: 'Xuân Thu Thiền + Nguyệt Quang/Mang + Băng Phách',
    matches: (j) => j.includes('xuân thu') && j.includes('nguyệt') && j.includes('băng'),
    move: {
      name: 'Tam Cổ: Thời Không Băng Nguyệt Tuyệt Sát',
      subtitle: 'Tiên Đạo Sát Chiêu • Bộ 3 Cổ Trùng',
      desc: 'Đóng băng thời không, giáng 320% ATK toàn sân + Đóng Băng 1 lượt & Xuyên Giáp!',
      mult: 3.2,
      vfxTheme: 'ice',
      bonusEffect: 'massive_nuke',
    },
  },
  {
    id: 'tam-huyet-doc-u-anh',
    tier: '3 Cổ',
    requires: 'Hồng Liên/Huyết + Độc Xà + Ám Ảnh',
    matches: (j) => (j.includes('hồng liên') || j.includes('huyết')) && j.includes('độc') && j.includes('ám ảnh'),
    move: {
      name: 'Tam Cổ: Huyết Độc U Ảnh Diệt Thế Trận',
      subtitle: 'Ma Đạo Sát Chiêu • Bộ 3 Cổ Trùng',
      desc: 'Gây 310% ATK toàn sân + Gắn Độc 3 lượt + Hút 35% sát thương hồi cả đội!',
      mult: 3.1,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
    },
  },
  {
    id: 'tam-kim-cot-thanh-lien',
    tier: '3 Cổ',
    requires: 'Thiết Bì + Bạch Cốt + Thanh Liên',
    matches: (j) => j.includes('thiết bì') && j.includes('bạch cốt') && j.includes('thanh liên'),
    move: {
      name: 'Tam Cổ: Kim Cốt Thanh Liên Bất Hoại',
      subtitle: 'Thủ Công Toàn Diện • Bộ 3 Cổ Trùng',
      desc: 'Gây 295% ATK toàn sân + Dựng khiên 35% Max HP cho cả đội hình!',
      mult: 2.95,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
    },
  },
  {
    id: 'tam-co-nguyet-toan-luc',
    tier: '3 Cổ',
    requires: 'Toàn Lực + Tửu Trùng + Nguyệt Quang/Mang',
    matches: (j) => j.includes('toàn lực') && j.includes('tửu') && j.includes('nguyệt'),
    move: {
      name: 'Tam Cổ: Cổ Nguyệt Toàn Lực Phá Thiên',
      subtitle: 'Chiến Cổ Sát Chiêu • Bộ 3 Cổ Trùng',
      desc: 'Bùng nổ chân nguyên gây 315% ATK xuyên giáp + Hồi +30 Nộ cho toàn đội!',
      mult: 3.15,
      vfxTheme: 'blade',
      bonusEffect: 'pierce_rage',
    },
  },
  {
    id: 'song-quang-am-toan-luc',
    tier: '2 Cổ',
    requires: 'Xuân Thu Thiền + Toàn Lực Cổ',
    matches: (j) => j.includes('xuân thu') && j.includes('toàn lực'),
    move: {
      name: 'Song Cổ: Quang Âm Toàn Lực Sát Chiêu',
      subtitle: 'Sát Chiêu Tiên Phôi • Cặp 2 Cổ Trùng',
      desc: 'Đóng băng dòng thời gian & giáng đòn 295% ATK xuyên giáp toàn sân!',
      mult: 2.95,
      vfxTheme: 'time',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['xuân thu', 'toàn lực'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-nguyet-anh-thoi-gian',
    tier: '2 Cổ',
    requires: 'Xuân Thu Thiền + Nguyệt Quang/Mang',
    matches: (j) => j.includes('xuân thu') && j.includes('nguyệt'),
    move: {
      name: 'Song Cổ: Nguyệt Ảnh Nghịch Chuyển Thời Gian',
      subtitle: 'Trụ Đạo Hợp Kích • Cặp 2 Cổ Trùng',
      desc: 'Chém sóng trăng nghịch thời gian 290% ATK xuyên giáp + Hồi +30 Nộ toàn đội!',
      mult: 2.9,
      vfxTheme: 'time',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['xuân thu', 'nguyệt'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-thoi-gian-bang-phong',
    tier: '2 Cổ',
    requires: 'Xuân Thu Thiền + Băng Phách Cổ',
    matches: (j) => j.includes('xuân thu') && j.includes('băng'),
    move: {
      name: 'Song Cổ: Thời Gian Ngưng Đọng Băng Phong',
      subtitle: 'Khống Chế Tuyệt Đối • Cặp 2 Cổ Trùng',
      desc: 'Đóng băng toàn bộ phe địch 1 lượt + gây 280% ATK & dựng khiên toàn đội!',
      mult: 2.8,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      participantKeywords: ['xuân thu', 'băng'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-huyet-doc',
    tier: '2 Cổ',
    requires: 'Hồng Liên/Huyết + Độc Xà Cổ',
    matches: (j) => (j.includes('hồng liên') || j.includes('huyết')) && j.includes('độc'),
    move: {
      name: 'Song Cổ: Huyết Độc Thực Thiên Trận',
      subtitle: 'Sát Chiêu Ma Đạo • Cặp 2 Cổ Trùng',
      desc: 'Gây 275% ATK toàn sân + Gắn Độc 3 lượt + Hút 35% sát thương hồi cả đội!',
      mult: 2.75,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['hồng liên', 'huyết', 'độc'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-tuu-nguyet',
    tier: '2 Cổ',
    requires: 'Nguyệt Quang/Mang + Tửu Trùng',
    matches: (j) => j.includes('nguyệt') && j.includes('tửu'),
    move: {
      name: 'Song Cổ: Tửu Nguyệt Liên Hoàn Trảm',
      subtitle: 'Sát Chiêu Kinh Điển • Cặp 2 Cổ Trùng',
      desc: 'Chém sóng trăng 275% ATK xuyên 60% giáp + Hồi +30 Nộ cho toàn đội!',
      mult: 2.75,
      vfxTheme: 'blade',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['nguyệt', 'tửu'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-am-nguyet',
    tier: '2 Cổ',
    requires: 'Nguyệt Quang/Mang + Ám Ảnh Độn Cổ',
    matches: (j) => j.includes('nguyệt') && j.includes('ám ảnh'),
    move: {
      name: 'Song Cổ: Ám Nguyệt Vô Ảnh Tuyệt Trảm',
      subtitle: 'Ám Sát Chí Mạng • Cặp 2 Cổ Trùng',
      desc: 'Xuất chiêu từ bóng tối gây 285% ATK xuyên giáp toàn sân + Hồi +30 Nộ!',
      mult: 2.85,
      vfxTheme: 'blade',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['nguyệt', 'ám ảnh'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-hu-anh-toan-luc',
    tier: '2 Cổ',
    requires: 'Toàn Lực Cổ + Ám Ảnh Độn Cổ',
    matches: (j) => j.includes('toàn lực') && j.includes('ám ảnh'),
    move: {
      name: 'Song Cổ: Hư Ảnh Toàn Lực Đột Kích',
      subtitle: 'Bộc Phát Sát Thương • Cặp 2 Cổ Trùng',
      desc: 'Lao vào tử huyệt địch gây 285% ATK xuyên giáp cực mạnh!',
      mult: 2.85,
      vfxTheme: 'blade',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['toàn lực', 'ám ảnh'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-thiet-cot',
    tier: '2 Cổ',
    requires: 'Thiết Bì Cổ + Bạch Cốt Thuẫn Cổ',
    matches: (j) => j.includes('thiết bì') && j.includes('bạch cốt'),
    move: {
      name: 'Song Cổ: Thiết Cốt Kim Cương Phản Chấn',
      subtitle: 'Hộ Thể Kiên Cố • Cặp 2 Cổ Trùng',
      desc: 'Chấn động mặt đất 260% ATK toàn sân + Dựng khiên 35% Max HP toàn đội!',
      mult: 2.6,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      participantKeywords: ['thiết bì', 'bạch cốt'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-han-cot',
    tier: '2 Cổ',
    requires: 'Băng Phách Cổ + Thiết Bì / Bạch Cốt',
    matches: (j) => j.includes('băng') && (j.includes('bạch cốt') || j.includes('thiết bì')),
    move: {
      name: 'Song Cổ: Hàn Cốt Bất Diệt Trận',
      subtitle: 'Sát Chiêu Phòng Thủ • Cặp 2 Cổ Trùng',
      desc: 'Đóng băng 260% ATK toàn sân + Dựng khiên 35% Max HP cho cả đội hình!',
      mult: 2.6,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      participantKeywords: ['băng', 'bạch cốt', 'thiết bì'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-thanh-lien-doc',
    tier: '2 Cổ',
    requires: 'Độc Xà Cổ + Thanh Liên Cổ',
    matches: (j) => j.includes('độc') && j.includes('thanh liên'),
    move: {
      name: 'Song Cổ: Thanh Liên Tịnh Độc Phệ Hồn',
      subtitle: 'Công Thủ Hồi Phục • Cặp 2 Cổ Trùng',
      desc: 'Gây 270% ATK + Gắn Độc 3 lượt + Hút 35% sát thương hồi máu cho cả đội!',
      mult: 2.7,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['độc', 'thanh liên'],
      maxParticipants: 2,
    },
  },
];

/**
 * Trả về TẤT CẢ các Sát Chiêu Hợp Kích mà đội hình hiện tại kích hoạt được (cho phép chọn nhiều chiêu cùng lúc trong trận!)
 */
export const PET_COMBO_RECIPES: GuComboRecipe[] = [
  {
    id: 'pet-tam-dai-thai-co',
    tier: '3 Cổ',
    requires: '[UR] Tổ Long + Niết Bàn Phượng + Hỗn Độn Bạch Trạch',
    matches: (j) => j.includes('tổ long') && j.includes('niết bàn phượng') && j.includes('bạch trạch'),
    move: {
      name: 'Thái Cổ Hồng Hoang Diệt Thế Trận',
      subtitle: 'Hồng Hoang Thần Thú • Tam Tôn Hợp Kích (Cần 3 Thú)',
      desc: 'Tam Đại Thái Cổ Thần Thú mở Hỗn Độn giới, giáng 410% ATK xuyên thủ toàn sân + Tối thượng bạo sát!',
      mult: 4.1,
      vfxTheme: 'time',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['tổ long', 'niết bàn phượng', 'bạch trạch'],
      maxParticipants: 3,
    },
  },
  {
    id: 'pet-to-long-niet-ban',
    tier: '2 Cổ',
    requires: '[UR×UR] Tổ Long + Bất Tử Niết Bàn Phượng',
    matches: (j) => j.includes('tổ long') && j.includes('niết bàn phượng'),
    move: {
      name: 'Tổ Long Phần Thiên Niết Bàn Trận',
      subtitle: 'Thần Thú Chí Tôn • Long Phượng Chung Cực (2 Thú)',
      desc: 'Long Tức Thái Cổ hòa Bất Tử Chi Hỏa, thiêu rụi toàn sân 345% ATK bạo kích cực hạn!',
      mult: 3.45,
      vfxTheme: 'fire',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['tổ long', 'niết bàn phượng'],
      maxParticipants: 2,
    },
  },
  {
    id: 'pet-bach-trach-ho-phap',
    tier: '2 Cổ',
    requires: '[UR×UR] Hỗn Độn Bạch Trạch + (Tổ Long / Niết Bàn Phượng)',
    matches: (j) => j.includes('bạch trạch') && (j.includes('tổ long') || j.includes('niết bàn phượng')),
    move: {
      name: 'Bạch Trạch Thiên Cơ Thái Cổ Trận',
      subtitle: 'Thần Thú Hộ Giới • Quy Tắc Bất Bại (2 Thú)',
      desc: 'Thiên Cơ Đồ Lục khóa sát toàn sân 335% ATK + Dựng Khiên Thần Thú 35% Max HP!',
      mult: 3.35,
      vfxTheme: 'lightning',
      bonusEffect: 'team_shield',
      participantKeywords: ['bạch trạch', 'tổ long', 'niết bàn phượng'],
      maxParticipants: 2,
    },
  },
  {
    id: 'pet-to-long-van-long',
    tier: '2 Cổ',
    requires: '[UR×SSR] Thái Cổ Tổ Long + (Thanh Long / Ứng Long)',
    matches: (j) => j.includes('tổ long') && (j.includes('thanh long') || j.includes('ứng long')),
    move: {
      name: 'Vạn Long Triều Tông Trận',
      subtitle: 'Chân Long Huyết Mạch • Lôi Đình Xuyên Giáp (2 Thú)',
      desc: 'Thái Cổ Long Uy triệu hồi vạn long giáng thế, gây 315% ATK xuyên giáp + Hồi 20 Nộ đội hình!',
      mult: 3.15,
      vfxTheme: 'lightning',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['tổ long', 'thanh long', 'ứng long'],
      maxParticipants: 2,
    },
  },
  {
    id: 'pet-niet-ban-phuong-hoa',
    tier: '2 Cổ',
    requires: '[UR×SSR/SR] Niết Bàn Phượng + (Chu Tước / Huyền Điểu)',
    matches: (j) => j.includes('niết bàn phượng') && (j.includes('chu tước') || j.includes('huyền điểu')),
    move: {
      name: 'Phượng Vũ Cửu Thiên Phần Trận',
      subtitle: 'Thánh Hỏa Tái Sinh • Hồi Huyết Toàn Đội (2 Thú)',
      desc: 'Phượng Hoàng Dực thiêu đốt bầu trời gây 310% ATK toàn sân + Hồi 25% HP toàn đội!',
      mult: 3.1,
      vfxTheme: 'fire',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['niết bàn phượng', 'chu tước', 'huyền điểu'],
      maxParticipants: 2,
    },
  },
  {
    id: 'pet-long-phuong-trinh-tuong',
    tier: '2 Cổ',
    requires: '[SSR×SSR] Chu Tước + (Thanh Long / Ứng Long)',
    matches: (j) => j.includes('chu tước') && (j.includes('thanh long') || j.includes('ứng long')),
    move: {
      name: 'Long Phượng Trình Tường Trận',
      subtitle: 'Thánh Thú Hợp Kích • Chính Đạo (2 Thú)',
      desc: 'Lôi đình & Niết Bàn hỏa hợp nhất gây 290% ATK toàn sân + Hồi 25% HP toàn đội!',
      mult: 2.9,
      vfxTheme: 'fire',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['chu tước', 'thanh long', 'ứng long'],
      maxParticipants: 2,
    },
  },
  {
    id: 'pet-bach-ho-kim-si',
    tier: '2 Cổ',
    requires: '[SSR/SR] (Bạch Hổ / Cuồng Lang) + (Đại Bằng / Phong Báo / Sư Vương)',
    matches: (j) =>
      (j.includes('bạch hổ') || j.includes('cuồng lang')) &&
      (j.includes('đại bằng') || j.includes('phong tốc báo') || j.includes('sư vương')),
    move: {
      name: 'Cương Phong Phá Giáp Sát Trận',
      subtitle: 'Cuồng Thú Xung Phong • Phá Thủ Hồi Nộ (2 Thú)',
      desc: 'Áp sát tốc độ ánh sáng, xé toạc phòng tuyến 285% ATK xuyên giáp + Hồi 20 Nộ!',
      mult: 2.85,
      vfxTheme: 'lightning',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['bạch hổ', 'cuồng lang', 'đại bằng', 'phong tốc báo', 'sư vương'],
      maxParticipants: 2,
    },
  },
  {
    id: 'pet-tu-tuong-ho-phap',
    tier: '2 Cổ',
    requires: '[SSR/SR] (Huyền Quy / Kỳ Lân) + Bất kỳ Linh Thú',
    matches: (j) => j.includes('huyền quy') || j.includes('kỳ lân'),
    move: {
      name: 'Tứ Tượng Hộ Pháp Trận',
      subtitle: 'Linh Thú Trận Pháp • Thủ Công Toàn Diện (2 Thú)',
      desc: 'Gây 255% ATK toàn sân + Dựng khiên hộ thể 35% Max HP cho toàn đội Linh Thú!',
      mult: 2.55,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      participantKeywords: ['huyền quy', 'kỳ lân'],
      maxParticipants: 2,
    },
  },
  {
    id: 'pet-ho-bao-son-lam',
    tier: '2 Cổ',
    requires: '[SR×R / R×R] (Sư Vương / Cuồng Lang / Huyền Điểu / Huyền Quy) + (Linh Lộc / Giáp Hùng / Phong Báo)',
    matches: (j) =>
      (j.includes('sư vương') || j.includes('cuồng lang') || j.includes('huyền điểu') || j.includes('huyền quy')) &&
      (j.includes('linh lộc') || j.includes('giáp hùng') || j.includes('phong tốc báo')),
    move: {
      name: 'Sơn Lâm Bách Thú Hợp Kích',
      subtitle: 'Tân Thủ Linh Thú • Bền Bỉ Hồi Phục (2 Thú)',
      desc: 'Linh Thú sơn lâm đồng tâm hợp lực gây 245% ATK toàn sân + Hồi 25% HP toàn đội!',
      mult: 2.45,
      vfxTheme: 'blade',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['sư vương', 'cuồng lang', 'huyền điểu', 'huyền quy', 'linh lộc', 'giáp hùng', 'phong tốc báo'],
      maxParticipants: 2,
    },
  },
];

export function resolveAllTeamCombos(
  unitNames: string[],
  faction: 'NguThu' | 'CoSu'
): TeamComboMove[] {
  if (unitNames.length < 2) return [];
  const joined = unitNames.join(' ').toLowerCase();

  if (faction === 'CoSu') {
    const matched = GU_COMBO_RECIPES.filter((r) => r.matches(joined)).map((r) => r.move);
    if (matched.length > 0) return matched;
    return [
      {
        name: 'Vạn Cổ Quy Tông Sát Chiêu',
        subtitle: `Sát Chiêu Hợp Kích • ${unitNames.length} Cổ Trùng`,
        desc: 'Cả đội Cổ Trùng đồng loạt phóng thích chân nguyên, gây 260% ATK toàn sân & gắn Độc!',
        mult: 2.6,
        vfxTheme: 'blood',
        bonusEffect: 'poison_lifesteal',
      },
    ];
  }

  const matchedPets = PET_COMBO_RECIPES.filter((r) => r.matches(joined)).map((r) => r.move);
  if (matchedPets.length > 0) return matchedPets;
  return [
    {
      name: 'Tam Tài Linh Thú Hợp Kích',
      subtitle: `Trận Pháp Hợp Kích • ${unitNames.length} Linh Thú`,
      desc: 'Hội tụ linh khí đội hình giáng Thiên Lôi 265% ATK xuyên giáp toàn sân!',
      mult: 2.65,
      vfxTheme: 'lightning',
      bonusEffect: 'pierce_rage',
    },
  ];
}

export function resolveTeamCombo(
  unitNames: string[],
  faction: 'NguThu' | 'CoSu'
): TeamComboMove | null {
  const all = resolveAllTeamCombos(unitNames, faction);
  return all.length > 0 ? all[0] : null;
}

// =========================================================================
// NGŨ HÀNH TƯƠNG KHẮC: Kim ➔ Mộc ➔ Thổ ➔ Thủy ➔ Hỏa ➔ Kim (+30% / -15%)
// =========================================================================
export type FiveElement = 'Kim' | 'Moc' | 'Tho' | 'Thuy' | 'Hoa';

export const FIVE_ELEMENT_META: Record<
  FiveElement,
  { label: string; icon: string; colorClass: string; badgeClass: string; counters: FiveElement }
> = {
  Kim: {
    label: 'Kim',
    icon: '⚔️',
    colorClass: 'text-amber-300',
    badgeClass: 'bg-amber-950/80 border-amber-400/50 text-amber-200',
    counters: 'Moc',
  },
  Moc: {
    label: 'Mộc',
    icon: '🌿',
    colorClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-950/80 border-emerald-400/50 text-emerald-200',
    counters: 'Tho',
  },
  Tho: {
    label: 'Thổ',
    icon: '🪨',
    colorClass: 'text-yellow-500',
    badgeClass: 'bg-yellow-950/80 border-yellow-500/50 text-yellow-200',
    counters: 'Thuy',
  },
  Thuy: {
    label: 'Thủy',
    icon: '❄️',
    colorClass: 'text-cyan-300',
    badgeClass: 'bg-cyan-950/80 border-cyan-400/50 text-cyan-200',
    counters: 'Hoa',
  },
  Hoa: {
    label: 'Hỏa',
    icon: '🔥',
    colorClass: 'text-rose-400',
    badgeClass: 'bg-rose-950/80 border-rose-400/50 text-rose-200',
    counters: 'Kim',
  },
};

export function getUnitFiveElement(nameOrSpecies: string, faction: 'NguThu' | 'CoSu'): FiveElement {
  const lower = nameOrSpecies.toLowerCase();
  if (lower.includes('chu tước') || lower.includes('hỏa') || lower.includes('kỳ lân') || lower.includes('xích giao') || lower.includes('hồng liên') || lower.includes('huyết')) {
    return 'Hoa';
  }
  if (lower.includes('băng') || lower.includes('huyền quy') || lower.includes('loan') || lower.includes('tửu') || lower.includes('thủy')) {
    return 'Thuy';
  }
  if (lower.includes('độc') || lower.includes('mộc') || lower.includes('lộc') || lower.includes('xuân thu') || lower.includes('thanh liên')) {
    return 'Moc';
  }
  if (lower.includes('hùng') || lower.includes('thổ') || lower.includes('bạch cốt') || lower.includes('thiết bì') || lower.includes('toàn lực')) {
    return 'Tho';
  }
  if (lower.includes('kim') || lower.includes('bạch hổ') || lower.includes('đại bằng') || lower.includes('nguyệt') || lower.includes('long') || lower.includes('lôi')) {
    return 'Kim';
  }
  return faction === 'CoSu' ? 'Moc' : 'Kim';
}

export function getElementAdvantage(
  attacker: FiveElement,
  defender: FiveElement
): { mult: number; relation: 'counter' | 'resisted' | 'neutral'; label?: string } {
  if (FIVE_ELEMENT_META[attacker].counters === defender) {
    return { mult: 1.3, relation: 'counter', label: 'KHẮC HỆ +30%!' };
  }
  if (FIVE_ELEMENT_META[defender].counters === attacker) {
    return { mult: 0.85, relation: 'resisted', label: 'Bị Khắc -15%' };
  }
  return { mult: 1.0, relation: 'neutral' };
}

// =========================================================================
// LIÊN KẾT HỘ MỆNH LINH THÚ (TU SĨ): BUFF CHỈ SỐ CÁ NHÂN & KỸ NĂNG CÁ NHÂN
// =========================================================================
export interface PetGuardianBond {
  id: string;
  name: string;
  icon: string;
  requirementText: string;
  statSummary: string;
  skillUpgradeText: string;
  atkPct: number;        // e.g. 0.18 = +18% ATK
  hpPct: number;         // e.g. 0.15 = +15% HP
  defPct: number;        // e.g. 0.15 = +15% DEF
  skillMultBonus: number;// e.g. 0.2 = +20% hệ số Tuyệt Kỹ & Đại Chiêu cá nhân
  startShieldPct?: number;
  startRageBonus?: number;
  matchesUnit: (lowerName: string) => boolean;
}

export interface PetGuardianBondCatalogEntry {
  id: string;
  name: string;
  icon: string;
  requirementText: string;
  statSummary: string;
  skillUpgradeText: string;
  rarityTags: ('UR' | 'SSR' | 'SR' | 'R')[];
}

export const PET_GUARDIAN_BOND_CATALOG: PetGuardianBondCatalogEntry[] = [
  {
    id: 'ur-tam-dai-thai-co',
    name: 'Thái Cổ Chí Tôn Hộ Mệnh (UR×UR)',
    icon: '👑🔥',
    requirementText: '≥2 Thần Thú UR (Tổ Long / Phượng Hoàng / Bạch Trạch)',
    statSummary: '+28% ATK • +25% HP • +20% DEF',
    skillUpgradeText: 'Cường hóa Tuyệt Kỹ & Đại Chiêu cá nhân +32% uy lực & +30 Nộ khởi đầu!',
    rarityTags: ['UR'],
  },
  {
    id: 'ur-to-long-thong-ngu',
    name: 'Tổ Long Thống Ngự (UR×SSR/SR)',
    icon: '🐉⚡',
    requirementText: 'Thái Cổ Tổ Long (UR) + Long Tộc (Thanh Long / Ứng Long / Xích Giao)',
    statSummary: '+25% ATK • +18% HP',
    skillUpgradeText: 'Long uy cộng hưởng +28% uy lực kỹ năng & khởi đầu +25 Nộ!',
    rarityTags: ['UR', 'SSR', 'SR'],
  },
  {
    id: 'ur-phuong-hoang-niet-ban',
    name: 'Phượng Hoàng Niết Bàn Duyên (UR×SSR/SR/R)',
    icon: '🔥🦅',
    requirementText: 'Bất Tử Phượng Hoàng (UR) + Vũ Tộc / Hỏa Thú (Chu Tước / Đại Bằng / Loan / Ưng / Hỏa Hồ)',
    statSummary: '+25% ATK • +15% HP',
    skillUpgradeText: 'Phượng hỏa truyền thừa +28% uy lực kỹ năng & +20 Nộ khởi đầu!',
    rarityTags: ['UR', 'SSR', 'SR', 'R'],
  },
  {
    id: 'ur-bach-trach-thien-co',
    name: 'Bạch Trạch Thiên Cơ Hộ Pháp (UR×SSR/SR/R)',
    icon: '☯️✨',
    requirementText: 'Hỗn Độn Bạch Trạch (UR) + Thụy Thú / Thủ Vệ (Kỳ Lân / Quy / Lộc / Hùng)',
    statSummary: '+22% HP • +22% DEF',
    skillUpgradeText: 'Bát Quái hộ thể: Khiên 25% HP đầu trận, +25 Nộ & +22% kỹ năng!',
    rarityTags: ['UR', 'SSR', 'SR', 'R'],
  },
  {
    id: 'sr-r-ho-bao-loi-phong',
    name: 'Hổ Báo Lôi Phong (SR×R)',
    icon: '🐯⚡',
    requirementText: 'Bạch Hổ / Lôi Miêu (SR) + Lôi Báo / Huyết Nha / Phong Hồ (R)',
    statSummary: '+16% ATK • +10% HP',
    skillUpgradeText: 'Tốc chiến bạo phát: Kỹ năng cá nhân +18% uy lực!',
    rarityTags: ['SSR', 'SR', 'R'],
  },
  {
    id: 'sr-r-bang-hoa-song-tu',
    name: 'Băng Hỏa Song Tu (SR×R)',
    icon: '❄️🔥',
    requirementText: 'Băng Loan / Huyền Quy (SR) + Tuyết Hồ / Băng Sương / Xích Hỏa (R)',
    statSummary: '+15% HP • +15% DEF',
    skillUpgradeText: 'Khởi đầu nhận Khiên 18% HP & kỹ năng cá nhân +15% uy lực!',
    rarityTags: ['SR', 'R'],
  },
  {
    id: 'long-phuong',
    name: 'Long Phượng Hộ Mệnh',
    icon: '🐉🔥',
    requirementText: 'Long Tộc (Thanh Long / Ứng Long / Xích Giao) + Chu Tước',
    statSummary: '+18% ATK • +12% HP',
    skillUpgradeText: 'Cường hóa Tuyệt Kỹ & Đại Chiêu cá nhân +22% uy lực, khởi đầu +20 Nộ!',
    rarityTags: ['SSR', 'SR'],
  },
  {
    id: 'tu-thanh',
    name: 'Tứ Thánh Hộ Pháp',
    icon: '🛡️✨',
    requirementText: '≥2 Tứ Thánh Thú (Thanh Long / Bạch Hổ / Chu Tước / Huyền Quy)',
    statSummary: '+15% DEF • +15% HP',
    skillUpgradeText: 'Kỹ năng cá nhân +15% uy lực & khởi đầu nhận Khiên Hộ Mệnh 18% HP!',
    rarityTags: ['SSR', 'SR'],
  },
  {
    id: 'hoa-duyen',
    name: 'Hồng Trần Hỏa Duyên',
    icon: '🦊🔥',
    requirementText: 'Hồ Tộc + (Chu Tước / Kỳ Lân / Xích Giao)',
    statSummary: '+16% ATK • +10% HP',
    skillUpgradeText: 'Kỹ năng cá nhân +18% uy lực & khởi đầu +15 Nộ!',
    rarityTags: ['SSR', 'SR', 'R'],
  },
  {
    id: 'loi-phong',
    name: 'Lôi Phong Song Tuyệt',
    icon: '⚡🦅',
    requirementText: '(Bạch Hổ / Lôi Miêu) + Kim Sí Đại Bằng',
    statSummary: '+18% ATK • +10% DEF',
    skillUpgradeText: 'Kỹ năng cá nhân +20% uy lực xuyên giáp!',
    rarityTags: ['SSR', 'SR'],
  },
  {
    id: 'son-lam',
    name: 'Sơn Lâm Hộ Vệ',
    icon: '🌿🐻',
    requirementText: 'Linh Lộc + (Sơn Hùng / Huyền Quy / Kỳ Lân)',
    statSummary: '+20% HP • +18% DEF',
    skillUpgradeText: 'Khởi đầu nhận Khiên 20% HP & kỹ năng cá nhân +15% uy lực!',
    rarityTags: ['SSR', 'SR', 'R'],
  },
  {
    id: 'ngu-hanh-tuong-sinh',
    name: 'Ngũ Hành Tương Sinh Hộ Mệnh',
    icon: '☯️',
    requirementText: '3 Linh Thú Khác Hệ Ngũ Hành (Bất kỳ phẩm chất)',
    statSummary: '+12% ATK • +12% DEF • +12% HP',
    skillUpgradeText: 'Toàn đội cường hóa kỹ năng cá nhân +12% uy lực & +10 Nộ khởi đầu!',
    rarityTags: ['UR', 'SSR', 'SR', 'R'],
  },
];

export function resolvePetGuardianBonds(petNames: string[]): PetGuardianBond[] {
  if (petNames.length < 2) return [];
  const lowers = petNames.map((n) => n.toLowerCase());
  const has = (kw: string) => lowers.some((n) => n.includes(kw));
  const bonds: PetGuardianBond[] = [];

  // ==================== LIÊN KẾT UR CHÍ TÔN & LIÊN BẬC UR×SSR/SR/R ====================
  const urBeasts = lowers.filter(
    (n) => n.includes('tổ long') || n.includes('phượng hoàng') || n.includes('bạch trạch')
  );
  if (urBeasts.length >= 2) {
    bonds.push({
      id: 'ur-tam-dai-thai-co',
      name: 'Thái Cổ Chí Tôn Hộ Mệnh (UR×UR)',
      icon: '👑🔥',
      requirementText: '≥2 Thần Thú UR (Tổ Long / Phượng Hoàng / Bạch Trạch)',
      statSummary: '+28% ATK • +25% HP • +20% DEF',
      skillUpgradeText: 'Cường hóa Tuyệt Kỹ & Đại Chiêu cá nhân +32% uy lực & +30 Nộ khởi đầu!',
      atkPct: 0.28,
      hpPct: 0.25,
      defPct: 0.2,
      skillMultBonus: 0.32,
      startRageBonus: 30,
      matchesUnit: (n) => n.includes('tổ long') || n.includes('phượng hoàng') || n.includes('bạch trạch'),
    });
  }

  // UR Tổ Long + Long Tộc (SSR Thanh Long / Ứng Long / SR Xích Giao)
  if (has('tổ long') && (has('thanh long') || has('ứng long') || has('xích giao'))) {
    bonds.push({
      id: 'ur-to-long-thong-ngu',
      name: 'Tổ Long Thống Ngự (UR×SSR/SR)',
      icon: '🐉⚡',
      requirementText: 'Thái Cổ Tổ Long (UR) + Long Tộc (SSR/SR)',
      statSummary: '+25% ATK • +18% HP',
      skillUpgradeText: 'Long uy cộng hưởng +28% uy lực kỹ năng & khởi đầu +25 Nộ!',
      atkPct: 0.25,
      hpPct: 0.18,
      defPct: 0,
      skillMultBonus: 0.28,
      startRageBonus: 25,
      matchesUnit: (n) => n.includes('long') || n.includes('giao'),
    });
  }

  // UR Phượng Hoàng + Vũ Tộc / Hỏa Tộc (SSR Chu Tước / Đại Bằng / SR Loan / R Ưng / Hỏa Hồ)
  if (
    has('phượng hoàng') &&
    (has('chu tước') || has('đại bằng') || has('loan') || has('ưng') || has('hỏa hồ'))
  ) {
    bonds.push({
      id: 'ur-phuong-hoang-niet-ban',
      name: 'Phượng Hoàng Niết Bàn Duyên (UR×SSR/SR/R)',
      icon: '🔥🦅',
      requirementText: 'Bất Tử Phượng Hoàng (UR) + Vũ Tộc / Hỏa Thú',
      statSummary: '+25% ATK • +15% HP',
      skillUpgradeText: 'Phượng hỏa truyền thừa +28% uy lực kỹ năng & +20 Nộ khởi đầu!',
      atkPct: 0.25,
      hpPct: 0.15,
      defPct: 0,
      skillMultBonus: 0.28,
      startRageBonus: 20,
      matchesUnit: (n) =>
        n.includes('phượng hoàng') ||
        n.includes('chu tước') ||
        n.includes('đại bằng') ||
        n.includes('loan') ||
        n.includes('ưng') ||
        n.includes('hỏa hồ'),
    });
  }

  // UR Bạch Trạch + Thụy Thú / Thủ Vệ (SSR Kỳ Lân / SR Huyền Quy / Huyền Hùng / R Lộc / Sơn Hùng)
  if (
    has('bạch trạch') &&
    (has('kỳ lân') || has('huyền quy') || has('ngọc quy') || has('thạch quy') || has('lộc') || has('hùng'))
  ) {
    bonds.push({
      id: 'ur-bach-trach-thien-co',
      name: 'Bạch Trạch Thiên Cơ Hộ Pháp (UR×SSR/SR/R)',
      icon: '☯️✨',
      requirementText: 'Hỗn Độn Bạch Trạch (UR) + Thụy Thú / Thủ Vệ',
      statSummary: '+22% HP • +22% DEF',
      skillUpgradeText: 'Bát Quái hộ thể: Khiên 25% HP đầu trận, +25 Nộ & +22% kỹ năng!',
      atkPct: 0,
      hpPct: 0.22,
      defPct: 0.22,
      skillMultBonus: 0.22,
      startShieldPct: 0.25,
      startRageBonus: 25,
      matchesUnit: (n) =>
        n.includes('bạch trạch') ||
        n.includes('kỳ lân') ||
        n.includes('quy') ||
        n.includes('lộc') ||
        n.includes('hùng'),
    });
  }

  // Liên bậc SR/SSR × R: Hổ Báo Lôi Phong
  if ((has('bạch hổ') || has('lôi miêu')) && (has('lôi báo') || has('huyết nha') || has('phong hồ'))) {
    bonds.push({
      id: 'sr-r-ho-bao-loi-phong',
      name: 'Hổ Báo Lôi Phong (SR×R)',
      icon: '🐯⚡',
      requirementText: 'Bạch Hổ / Lôi Miêu (SR) + Lôi Báo / Huyết Hổ / Phong Hồ (R)',
      statSummary: '+16% ATK • +10% HP',
      skillUpgradeText: 'Tốc chiến bạo phát: Kỹ năng cá nhân +18% uy lực!',
      atkPct: 0.16,
      hpPct: 0.1,
      defPct: 0,
      skillMultBonus: 0.18,
      matchesUnit: (n) =>
        n.includes('hổ') || n.includes('lôi miêu') || n.includes('báo') || n.includes('phong hồ'),
    });
  }

  // Liên bậc SR × R: Băng Hỏa Song Tu
  if ((has('băng loan') || has('huyền quy')) && (has('tuyết hồ') || has('băng sương') || has('xích hỏa'))) {
    bonds.push({
      id: 'sr-r-bang-hoa-song-tu',
      name: 'Băng Hỏa Song Tu (SR×R)',
      icon: '❄️🔥',
      requirementText: 'Băng Loan / Huyền Quy (SR) + Tuyết Hồ / Băng Hùng / Hỏa Lộc (R)',
      statSummary: '+15% HP • +15% DEF',
      skillUpgradeText: 'Khởi đầu nhận Khiên 18% HP & kỹ năng cá nhân +15% uy lực!',
      atkPct: 0,
      hpPct: 0.15,
      defPct: 0.15,
      skillMultBonus: 0.15,
      startShieldPct: 0.18,
      matchesUnit: (n) =>
        n.includes('băng') || n.includes('huyền quy') || n.includes('tuyết hồ') || n.includes('xích hỏa'),
    });
  }

  // 1. Long Phượng Trình Tường (Thanh Long / Ứng Long + Chu Tước)
  if ((has('thanh long') || has('ứng long') || has('xích giao')) && has('chu tước')) {
    bonds.push({
      id: 'long-phuong',
      name: 'Long Phượng Hộ Mệnh',
      icon: '🐉🔥',
      requirementText: 'Long Tộc + Chu Tước',
      statSummary: '+18% ATK • +12% HP',
      skillUpgradeText: 'Cường hóa Tuyệt Kỹ & Đại Chiêu cá nhân +22% uy lực, khởi đầu +20 Nộ!',
      atkPct: 0.18,
      hpPct: 0.12,
      defPct: 0,
      skillMultBonus: 0.22,
      startRageBonus: 20,
      matchesUnit: (n) => n.includes('long') || n.includes('giao') || n.includes('chu tước'),
    });
  }

  // 2. Tứ Thánh Hộ Pháp (2+ trong Thanh Long / Bạch Hổ / Chu Tước / Huyền Quy)
  const fourBeasts = lowers.filter(
    (n) => n.includes('thanh long') || n.includes('bạch hổ') || n.includes('chu tước') || n.includes('huyền quy')
  );
  if (fourBeasts.length >= 2) {
    bonds.push({
      id: 'tu-thanh',
      name: 'Tứ Thánh Hộ Pháp',
      icon: '🛡️✨',
      requirementText: '≥2 Tứ Thánh Thú',
      statSummary: '+15% DEF • +15% HP',
      skillUpgradeText: 'Kỹ năng cá nhân +15% uy lực & khởi đầu nhận Khiên Hộ Mệnh 18% HP!',
      atkPct: 0,
      hpPct: 0.15,
      defPct: 0.15,
      skillMultBonus: 0.15,
      startShieldPct: 0.18,
      matchesUnit: (n) =>
        n.includes('thanh long') || n.includes('bạch hổ') || n.includes('chu tước') || n.includes('huyền quy'),
    });
  }

  // 3. Hồng Trần Hỏa Duyên (Hồ Ly + Chu Tước / Kỳ Lân)
  if (has('hồ') && (has('chu tước') || has('kỳ lân') || has('xích giao'))) {
    bonds.push({
      id: 'hoa-duyen',
      name: 'Hồng Trần Hỏa Duyên',
      icon: '🦊🔥',
      requirementText: 'Hồ Tộc + Hỏa Thú',
      statSummary: '+16% ATK • +10% HP',
      skillUpgradeText: 'Kỹ năng cá nhân +18% uy lực & khởi đầu +15 Nộ!',
      atkPct: 0.16,
      hpPct: 0.1,
      defPct: 0,
      skillMultBonus: 0.18,
      startRageBonus: 15,
      matchesUnit: (n) => n.includes('hồ') || n.includes('chu tước') || n.includes('kỳ lân') || n.includes('giao'),
    });
  }

  // 4. Lôi Phong Song Tuyệt (Bạch Hổ / Lôi Miêu + Kim Sí Đại Bằng)
  if ((has('bạch hổ') || has('lôi miêu')) && has('đại bằng')) {
    bonds.push({
      id: 'loi-phong',
      name: 'Lôi Phong Song Tuyệt',
      icon: '⚡🦅',
      requirementText: 'Bạch Hổ/Lôi Miêu + Đại Bằng',
      statSummary: '+18% ATK • +10% DEF',
      skillUpgradeText: 'Kỹ năng cá nhân +20% uy lực xuyên giáp!',
      atkPct: 0.18,
      hpPct: 0,
      defPct: 0.1,
      skillMultBonus: 0.2,
      matchesUnit: (n) => n.includes('bạch hổ') || n.includes('lôi miêu') || n.includes('đại bằng'),
    });
  }

  // 5. Sơn Lâm Hộ Vệ (Linh Lộc + Sơn Hùng / Huyền Quy)
  if (has('lộc') && (has('hùng') || has('huyền quy') || has('kỳ lân'))) {
    bonds.push({
      id: 'son-lam',
      name: 'Sơn Lâm Hộ Vệ',
      icon: '🌿🐻',
      requirementText: 'Linh Lộc + Thủ Vệ Thú',
      statSummary: '+20% HP • +18% DEF',
      skillUpgradeText: 'Khởi đầu nhận Khiên 20% HP & kỹ năng cá nhân +15% uy lực!',
      atkPct: 0,
      hpPct: 0.2,
      defPct: 0.18,
      skillMultBonus: 0.15,
      startShieldPct: 0.2,
      matchesUnit: (n) => n.includes('lộc') || n.includes('hùng') || n.includes('huyền quy') || n.includes('kỳ lân'),
    });
  }

  // 6. Ngũ Hành Tương Sinh (3 Linh Thú khác hệ Ngũ Hành)
  if (petNames.length >= 3) {
    const uniqueEls = new Set(petNames.map((n) => getUnitFiveElement(n, 'NguThu')));
    if (uniqueEls.size >= 3) {
      bonds.push({
        id: 'ngu-hanh-tuong-sinh',
        name: 'Ngũ Hành Tương Sinh Hộ Mệnh',
        icon: '☯️',
        requirementText: '3 Linh Thú Khác Hệ',
        statSummary: '+12% ATK • +12% DEF • +12% HP',
        skillUpgradeText: 'Toàn đội cường hóa kỹ năng cá nhân +12% uy lực & +10 Nộ khởi đầu!',
        atkPct: 0.12,
        hpPct: 0.12,
        defPct: 0.12,
        skillMultBonus: 0.12,
        startRageBonus: 10,
        matchesUnit: () => true,
      });
    }
  }

  return bonds;
}

// =========================================================================
// ĐỀ XUẤT ĐỘI HÌNH COMBO TỰ ĐỘNG TỐI ƯU TỪ TẤT CẢ ĐƠN VỊ ĐANG SỞ HỮU
// =========================================================================
export interface SquadCandidateUnit {
  id: string;
  name: string;
  atk: number;
  def: number;
  hp: number;
  cp: number;
}

export interface SquadRecommendation {
  unitIds: string[];       // Đã sắp xếp tối ưu: [0]=Tiền Phong (DEF/HP), [1]=Trung Quân (ATK), [2]=Hậu Vệ
  unitNames: string[];
  comboLabels: string[];
  totalCp: number;
  score: number;
}

export function suggestBestComboSquads(
  allUnits: SquadCandidateUnit[],
  faction: 'NguThu' | 'CoSu',
  maxSlots: number = 3
): SquadRecommendation[] {
  if (allUnits.length === 0) return [];

  // Giữ bản mạnh nhất (CP cao nhất) cho mỗi loài/tên gốc để tránh chọn trùng 2 con giống nhau
  const bestByBase = new Map<string, SquadCandidateUnit>();
  for (const u of allUnits) {
    const base = u.name
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s*\[[^\]]*\]/g, '')
      .trim()
      .toLowerCase();
    const prev = bestByBase.get(base);
    if (!prev || u.cp > prev.cp) {
      bestByBase.set(base, u);
    }
  }

  const pool = Array.from(bestByBase.values())
    .sort((a, b) => b.cp - a.cp)
    .slice(0, 16);

  const pickSize = Math.min(maxSlots, pool.length);
  const combosToEval: SquadCandidateUnit[][] = [];

  if (pickSize === 1) {
    pool.forEach((u) => combosToEval.push([u]));
  } else if (pickSize === 2) {
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        combosToEval.push([pool[i], pool[j]]);
      }
    }
  } else {
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        for (let k = j + 1; k < pool.length; k++) {
          combosToEval.push([pool[i], pool[j], pool[k]]);
        }
      }
    }
  }

  const orderOptimalSlots = (units: SquadCandidateUnit[]): SquadCandidateUnit[] => {
    if (units.length <= 1) return units;
    const rem = [...units];
    // Slot 0 (Tiền Phong): DEF & HP cao nhất
    rem.sort((a, b) => b.def * 2.2 + b.hp * 0.35 - (a.def * 2.2 + a.hp * 0.35));
    const tank = rem.shift()!;
    // Slot 1 (Trung Quân): ATK cao nhất
    rem.sort((a, b) => b.atk - a.atk);
    const carry = rem.shift()!;
    return [tank, carry, ...rem];
  };

  const scored: SquadRecommendation[] = combosToEval.map((group) => {
    const ordered = orderOptimalSlots(group);
    const names = ordered.map((u) => u.name);
    const totalCp = ordered.reduce((s, u) => s + u.cp, 0);
    let score = totalCp * 0.25;
    let comboLabels: string[] = [];

    if (faction === 'CoSu') {
      const moves = resolveAllTeamCombos(names, 'CoSu');
      comboLabels = moves.map((m) => m.name);
      for (const m of moves) {
        const isThree = m.maxParticipants !== 2;
        score += (isThree ? 4200 : 1900) + m.mult * 500;
      }
    } else {
      const bonds = resolvePetGuardianBonds(names);
      comboLabels = bonds.map((b) => `${b.icon} ${b.name}`);
      for (const b of bonds) {
        score += 2200 + (b.atkPct + b.hpPct + b.defPct + b.skillMultBonus) * 3200;
      }
    }

    return {
      unitIds: ordered.map((u) => u.id),
      unitNames: names,
      comboLabels,
      totalCp,
      score,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  // Chọn tối đa 3 đội hình đề xuất đa dạng (khác nhau ít nhất 1 combo hoặc 1 đơn vị chủ lực)
  const top: SquadRecommendation[] = [];
  const seenSig = new Set<string>();
  for (const rec of scored) {
    const sig = [...rec.unitIds].sort().join('|');
    if (seenSig.has(sig)) continue;
    seenSig.add(sig);
    top.push(rec);
    if (top.length >= 3) break;
  }
  return top;
}
