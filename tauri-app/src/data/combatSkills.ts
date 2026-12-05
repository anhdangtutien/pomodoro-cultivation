export type PassiveEffectType =
  | 'lifesteal'
  | 'crit_master'
  | 'armor_pierce'
  | 'thorns'
  | 'regen'
  | 'rage_boost'
  | 'poison_master'
  | 'berserk'
  | 'undying'
  | 'assist_followup';

export type ActiveSkillEffect =
  | 'damage'
  | 'pierce'
  | 'lifesteal'
  | 'poison'
  | 'shield_strike'
  | 'team_heal'
  | 'taunt_fortify'
  | 'fortify_stance'
  | 'buff_team_atk'
  | 'buff_team_def'
  | 'buff_team_pierce'
  | 'silence'
  | 'revive_heal'
  | 'rage_drain'
  | 'cleanse_rage'
  | 'counter_stance'
  | 'detonate_dot';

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
      skillName: 'Thiên Mệnh Câm Lặng',
      skillDesc: '185% ATK • Phong ấn mục tiêu Câm Lặng (Bỏ 1 lượt) & xuyên giáp',
      skillMult: 1.85,
      skillEffect: 'silence',
      ultName: 'Thiên Mệnh Đoạn Tuyệt',
      ultDesc: '285% ATK toàn sân • Xuyên giáp tuyệt đối & Hút 35 Nộ của địch (+20 Nộ bản thân)',
      ultMult: 2.85,
      ultIsAoe: true,
      ultEffect: 'rage_drain',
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
      skillName: 'Luân Hồi Hộ Trận',
      skillDesc: '175% ATK • Buff toàn đội +35% DEF, -25% ST nhận & Khiên Luân Hồi',
      skillMult: 1.75,
      skillEffect: 'buff_team_def',
      ultName: 'Lục Đạo Luân Hồi • Nghịch Thời',
      ultDesc: '275% ATK toàn sân • Hồi 24% HP toàn đội & Hồi Sinh 1 đồng đội (42% HP)',
      ultMult: 2.75,
      ultIsAoe: true,
      ultEffect: 'revive_heal',
      passiveName: 'Bất Tử Luân Hồi (UR)',
      passiveDesc: 'Khởi đầu có sẵn +55 Nộ & mỗi lượt hành động tích thêm +20 Nộ.',
      passiveType: 'rage_boost',
    },
  },
  {
    match: 'huyền giáp',
    kit: {
      basicName: 'Huyền Giáp Trọng Kích',
      basicDesc: '115% ATK • Tích +40 Nộ',
      skillName: 'Huyền Giáp Trấn Sơn',
      skillDesc: '165% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+45% DEF, -40% ST) & Khiên 30% HP',
      skillMult: 1.65,
      skillEffect: 'taunt_fortify',
      ultName: 'Thái Cổ Huyền Giáp • Vạn Pháp Bất Xâm',
      ultDesc: '250% ATK toàn sân • Buff toàn đội +40% DEF, -30% ST nhận & Khiên 20% Max HP',
      ultMult: 2.5,
      ultIsAoe: true,
      ultEffect: 'buff_team_def',
      passiveName: 'Bất Diệt Huyền Giáp (UR)',
      passiveDesc: 'Khởi đầu nhận khiên 25% Max HP & phản 30% sát thương khi chịu đòn.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'bất hoại huyền quy',
    kit: {
      basicName: 'Huyền Quy Chấn Thuẫn',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Bất Hoại Khiêu Khích',
      skillDesc: '140% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+35% DEF, -35% ST) & Khiên 24% HP',
      skillMult: 1.4,
      skillEffect: 'taunt_fortify',
      ultName: 'Huyền Quy Bất Hoại Trận',
      ultDesc: '205% ATK toàn sân • Buff toàn đội +35% DEF, -25% ST nhận & Khiên 16% HP',
      ultMult: 2.05,
      ultIsAoe: true,
      ultEffect: 'buff_team_def',
      passiveName: 'Huyền Quy Phản Chấn',
      passiveDesc: 'Khởi đầu nhận khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'xuân thu thiền',
    kit: {
      basicName: 'Quang Âm Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Quang Âm Cổ Vũ',
      skillDesc: '145% ATK • Buff toàn đội +30% ATK & +35% Xuyên Giáp 2 lượt',
      skillMult: 1.45,
      skillEffect: 'buff_team_atk',
      ultName: 'Quang Âm Nghịch Chuyển',
      ultDesc: '220% ATK toàn sân • Thanh Tẩy sạch hiệu ứng xấu, hồi 18% HP & +25 Nộ toàn đội',
      ultMult: 2.2,
      ultIsAoe: true,
      ultEffect: 'cleanse_rage',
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
      skillName: 'Thú Hồn Phản Kích',
      skillDesc: '155% ATK • Bật Phản Kích 2 lượt + Khiên 22% HP (bị đánh lập tức chém trả)',
      skillMult: 1.55,
      skillEffect: 'counter_stance',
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
      skillName: 'Băng Giáp Khiêu Khích',
      skillDesc: '135% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+35% DEF, -35% ST) & Khiên 24% HP',
      skillMult: 1.35,
      skillEffect: 'taunt_fortify',
      ultName: 'Bắc Minh Băng Phong',
      ultDesc: '200% ATK toàn sân • Gây Câm Lặng (bỏ lượt) mục tiêu chính & 50% toàn địch',
      ultMult: 2.0,
      ultIsAoe: true,
      ultEffect: 'silence',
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
      skillDesc: '155% ATK • Hút 38% sát thương chuyển thành HP',
      skillMult: 1.55,
      skillEffect: 'lifesteal',
      ultName: 'Huyết Hải Vô Biên',
      ultDesc: '215% ATK toàn sân • Kích Nổ toàn bộ Độc/Huyết trên người địch gây sát thương chuẩn!',
      ultMult: 2.15,
      ultIsAoe: true,
      ultEffect: 'detonate_dot',
      passiveName: 'Huyết Liên Bất Diệt',
      passiveDesc: 'Bất Tử (1 lần/trận): Khi chịu đòn chí mạng tự giữ lại 18% HP không thể chết ngay.',
      passiveType: 'undying',
    },
  },
  {
    match: 'hư không mộng điệp',
    kit: {
      basicName: 'Mộng Cảnh Trảm',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Nhập Mộng Câm Lặng',
      skillDesc: '155% ATK • Đưa mục tiêu vào mộng ảo Câm Lặng (Bỏ 1 lượt)',
      skillMult: 1.55,
      skillEffect: 'silence',
      ultName: 'Hư Không Đại Mộng',
      ultDesc: '220% ATK toàn sân • Buff toàn đội +45% Xuyên Giáp & +20% Bạo Kích 3 lượt',
      ultMult: 2.2,
      ultIsAoe: true,
      ultEffect: 'buff_team_pierce',
      passiveName: 'Ảo Mộng Chí Mạng',
      passiveDesc: 'Tăng +25% tỉ lệ Bạo Kích và +25% sát thương Bạo Kích.',
      passiveType: 'crit_master',
    },
  },
  {
    match: 'lôi đình',
    kit: {
      basicName: 'Lôi Tiễn Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Lôi Âm Phong Hồn',
      skillDesc: '160% ATK • Sấm rền phong ấn khiến mục tiêu Câm Lặng (Bỏ 1 lượt)',
      skillMult: 1.6,
      skillEffect: 'silence',
      ultName: 'Cửu Tiêu Thần Lôi Cổ',
      ultDesc: '230% ATK toàn sân • Sét tím phá giáp toàn bộ phe địch',
      ultMult: 2.3,
      ultIsAoe: true,
      ultEffect: 'pierce',
      passiveName: 'Tử Lôi Sát Ý',
      passiveDesc: 'Mọi đòn đánh bỏ qua 40% phòng ngự của mục tiêu.',
      passiveType: 'armor_pierce',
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
      skillName: 'Tửu Khí Đề Thuần',
      skillDesc: '140% ATK • Buff toàn đội +30% ATK & +35% Xuyên Giáp 2 lượt',
      skillMult: 1.4,
      skillEffect: 'buff_team_atk',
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
      ultDesc: '205% ATK toàn sân • Kích Nổ toàn bộ Độc đang tích trên mục tiêu (hoặc gắn Độc mới)',
      ultMult: 2.05,
      ultIsAoe: true,
      ultEffect: 'detonate_dot',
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
      skillName: 'Cốt Thuẫn Khiêu Khích',
      skillDesc: '130% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+35% DEF, -35% ST) & Khiên 24% HP',
      skillMult: 1.3,
      skillEffect: 'taunt_fortify',
      ultName: 'Vạn Cốt Trấn Ma',
      ultDesc: '190% ATK toàn sân • Buff toàn đội +35% DEF, -25% ST nhận & Khiên 14% HP',
      ultMult: 1.9,
      ultIsAoe: true,
      ultEffect: 'buff_team_def',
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
      passiveName: 'Ảnh Bộ Hiệp Chiến',
      passiveDesc: 'Đánh Ké (60%): Mỗi khi đồng đội ra đòn lập tức lao tới chém bồi 55% ATK & +10 Nộ!',
      passiveType: 'assist_followup',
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
      ultDesc: '190% ATK toàn sân • Thanh Tẩy sạch hiệu ứng xấu, hồi 18% HP & +25 Nộ toàn đội',
      ultMult: 1.9,
      ultIsAoe: true,
      ultEffect: 'cleanse_rage',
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
      skillName: 'Thiết Bì Khiêu Khích',
      skillDesc: '130% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+35% DEF, -35% ST) & Khiên 24% HP',
      skillMult: 1.3,
      skillEffect: 'taunt_fortify',
      ultName: 'Kim Cương Hộ Trận',
      ultDesc: '190% ATK toàn sân • Buff toàn đội +35% DEF, -25% ST nhận & Khiên',
      ultMult: 1.9,
      ultIsAoe: true,
      ultEffect: 'buff_team_def',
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
      ultDesc: '305% ATK toàn sân • Xuyên giáp tuyệt đối & Hút 35 Nộ của địch (+20 Nộ bản thân)',
      ultMult: 3.05,
      ultIsAoe: true,
      ultEffect: 'rage_drain',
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
      ultDesc: '315% ATK toàn sân • Hồi 24% HP toàn đội & Hồi Sinh 1 đồng đội đã gục (42% HP)',
      ultMult: 3.15,
      ultIsAoe: true,
      ultEffect: 'revive_heal',
      passiveName: 'Bất Tử Niết Bàn (UR)',
      passiveDesc: 'Bất Tử (1 lần/trận): Khi chịu đòn chí mạng tự hồi 18% HP vượt cửa tử!',
      passiveType: 'undying',
    },
  },
  {
    match: 'bạch trạch',
    kit: {
      basicName: 'Thiên Nhãn Tinh Mang',
      basicDesc: '115% ATK ánh sao Bát Quái • Tích +40 Nộ',
      skillName: 'Thiên Cơ Phá Trận',
      skillDesc: '175% ATK • Buff toàn đội +30% ATK & +35% Xuyên Giáp 2 lượt',
      skillMult: 1.75,
      skillEffect: 'buff_team_atk',
      ultName: 'Bát Quái Thiên Cơ • Vạn Pháp Quy Tông',
      ultDesc: '275% ATK toàn sân • Thanh Tẩy sạch hiệu ứng xấu, hồi 18% HP & +25 Nộ toàn đội',
      ultMult: 2.75,
      ultIsAoe: true,
      ultEffect: 'cleanse_rage',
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
      ultDesc: '230% ATK toàn sân • Kích Nổ toàn bộ Thiêu Đốt trên địch gây sát thương chuẩn!',
      ultMult: 2.3,
      ultIsAoe: true,
      ultEffect: 'detonate_dot',
      passiveName: 'Bất Diệt Niết Bàn',
      passiveDesc: 'Bất Tử (1 lần/trận): Khi chịu đòn chí mạng tự giữ lại 18% HP không thể chết ngay.',
      passiveType: 'undying',
    },
  },
  {
    match: 'thanh long',
    kit: {
      basicName: 'Long Trảo Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Long Ngâm Cổ Vũ',
      skillDesc: '155% ATK • Buff toàn đội +30% ATK & +35% Xuyên Giáp 2 lượt',
      skillMult: 1.55,
      skillEffect: 'buff_team_atk',
      ultName: 'Cửu Thiên Lôi Kiếp',
      ultDesc: '225% ATK toàn sân • Gọi thiên lôi giáng xuống xuyên giáp toàn địch',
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
      skillName: 'Mê Hồn Câm Lặng',
      skillDesc: '160% ATK • Mị thuật khiến mục tiêu Câm Lặng (Bỏ 1 lượt)',
      skillMult: 1.6,
      skillEffect: 'silence',
      ultName: 'Huyễn Mộng Khuynh Thành',
      ultDesc: '220% ATK toàn sân • Buff toàn đội +45% Xuyên Giáp & +20% Bạo Kích 3 lượt',
      ultMult: 2.2,
      ultIsAoe: true,
      ultEffect: 'buff_team_pierce',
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
      skillName: 'Kỳ Lân Khiêu Khích',
      skillDesc: '145% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+35% DEF, -35% ST) & Khiên 24% HP',
      skillMult: 1.45,
      skillEffect: 'taunt_fortify',
      ultName: 'Thụy Thú Hộ Trận',
      ultDesc: '210% ATK toàn sân • Buff toàn đội +35% DEF, -25% ST nhận & Khiên 14% HP',
      ultMult: 2.1,
      ultIsAoe: true,
      ultEffect: 'buff_team_def',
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
      passiveName: 'Kim Sí Hiệp Chiến',
      passiveDesc: 'Đánh Ké (60%): Khi đồng đội ra đòn lập tức vồ xuống bồi 55% ATK & +10 Nộ!',
      passiveType: 'assist_followup',
    },
  },
  {
    match: 'ứng long',
    kit: {
      basicName: 'Lôi Điện Trảo',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Tử Tiêu Phong Ấn',
      skillDesc: '160% ATK • Giáng Lôi Ấn khiến mục tiêu Câm Lặng (Bỏ 1 lượt)',
      skillMult: 1.6,
      skillEffect: 'silence',
      ultName: 'Tử Tiêu Thần Lôi',
      ultDesc: '230% ATK toàn sân • Sấm tím diệt trừ & xuyên giáp toàn địch',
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
      skillName: 'Huyền Vũ Khiêu Khích',
      skillDesc: '130% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+35% DEF, -35% ST) & Khiên 24% HP',
      skillMult: 1.3,
      skillEffect: 'taunt_fortify',
      ultName: 'Bắc Hải Bất Diệt Trận',
      ultDesc: '190% ATK toàn sân • Bật Thế Thủ (+40% DEF, -40% ST) & Khiên 30% Max HP',
      ultMult: 1.9,
      ultIsAoe: true,
      ultEffect: 'fortify_stance',
      passiveName: 'Huyền Vũ Phản Thương',
      passiveDesc: 'Khởi đầu có khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'huyền vũ',
    kit: {
      basicName: 'Bắc Minh Thần Chấn',
      basicDesc: '115% ATK • Tích +40 Nộ',
      skillName: 'Huyền Vũ Khiêu Khích',
      skillDesc: '165% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+45% DEF, -40% ST) & Khiên 30% HP',
      skillMult: 1.65,
      skillEffect: 'taunt_fortify',
      ultName: 'Bắc Minh Huyền Thuẫn • Vạn Kiếp Bất Phá',
      ultDesc: '250% ATK toàn sân • Buff toàn đội +40% DEF, -30% ST nhận & Khiên 20% Max HP',
      ultMult: 2.5,
      ultIsAoe: true,
      ultEffect: 'buff_team_def',
      passiveName: 'Thủy Tổ Huyền Vũ (UR)',
      passiveDesc: 'Khởi đầu nhận khiên 25% Max HP & phản 30% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'trấn nhạc',
    kit: {
      basicName: 'Sơn Nhạc Trọng Chưởng',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Sơn Thần Khiêu Khích',
      skillDesc: '140% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+35% DEF, -35% ST) & Khiên 24% HP',
      skillMult: 1.4,
      skillEffect: 'taunt_fortify',
      ultName: 'Thái Sơn Áp Đỉnh • Hộ Thuẫn',
      ultDesc: '205% ATK toàn sân • Buff toàn đội +35% DEF, -25% ST nhận & Khiên 16% HP',
      ultMult: 2.05,
      ultIsAoe: true,
      ultEffect: 'buff_team_def',
      passiveName: 'Bàn Thạch Bất Phá',
      passiveDesc: 'Khởi đầu nhận khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'hùng',
    kit: {
      basicName: 'Bạo Hùng Chưởng',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Sơn Hùng Khiêu Khích',
      skillDesc: '135% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+35% DEF, -35% ST) & Khiên 24% HP',
      skillMult: 1.35,
      skillEffect: 'taunt_fortify',
      ultName: 'Bất Động Như Sơn',
      ultDesc: '195% ATK toàn sân • Thế Thủ Kiên Cố (+40% DEF, -40% ST) & Khiên 30% HP',
      ultMult: 1.95,
      ultIsAoe: true,
      ultEffect: 'fortify_stance',
      passiveName: 'Thiết Giáp Hộ Chủ',
      passiveDesc: 'Khởi đầu nhận khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'thạch quy',
    kit: {
      basicName: 'Nham Giáp Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Nham Thạch Khiêu Khích',
      skillDesc: '130% ATK • Khiêu Khích hút 3 đòn/2 lượt + Thế Thủ (+35% DEF, -35% ST) & Khiên 24% HP',
      skillMult: 1.3,
      skillEffect: 'taunt_fortify',
      ultName: 'Bá Hạ Trấn Nhạc',
      ultDesc: '190% ATK toàn sân • Thế Thủ (+40% DEF, -40% ST) & Khiên 30% HP',
      ultMult: 1.9,
      ultIsAoe: true,
      ultEffect: 'fortify_stance',
      passiveName: 'Bàn Thạch Phản Chấn',
      passiveDesc: 'Khởi đầu nhận khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    },
  },
  {
    match: 'bạch hổ',
    kit: {
      basicName: 'Bạch Hổ Trảo',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: 'Bạch Hổ Phản Kích',
      skillDesc: '155% ATK • Bật Phản Kích 2 lượt + Khiên 22% HP (bị đánh lập tức vồ trả)',
      skillMult: 1.55,
      skillEffect: 'counter_stance',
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
      ultDesc: '210% ATK toàn sân • Kích Nổ toàn bộ Thiêu Đốt trên người địch (hoặc gắn Thiêu Đốt mới)',
      ultMult: 2.1,
      ultIsAoe: true,
      ultEffect: 'detonate_dot',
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
      skillDesc: '130% ATK • Hồi 20% HP cho đồng đội thấp máu nhất',
      skillMult: 1.3,
      skillEffect: 'team_heal',
      ultName: 'Vạn Mộc Thanh Tẩy',
      ultDesc: '185% ATK toàn sân • Thanh Tẩy sạch hiệu ứng xấu, hồi 18% HP & +25 Nộ toàn đội',
      ultMult: 1.85,
      ultIsAoe: true,
      ultEffect: 'cleanse_rage',
      passiveName: 'Thảo Mộc Dưỡng Sinh',
      passiveDesc: 'Đầu mỗi lượt tự động hồi 8% Max HP cho bản thân.',
      passiveType: 'regen',
    },
  },
  {
    match: 'xuân thu',
    kit: {
      basicName: 'Quang Âm Linh Vũ',
      basicDesc: '110% ATK • Tích +40 Nộ (Thời Quang Linh Thú)',
      skillName: 'Quang Âm Cổ Vũ',
      skillDesc: '150% ATK • Buff toàn đội +30% ATK & +35% Xuyên Giáp 2 lượt',
      skillMult: 1.5,
      skillEffect: 'buff_team_atk',
      ultName: 'Thời Quang Nghịch Chuyển',
      ultDesc: '235% ATK toàn sân • Thanh Tẩy sạch hiệu ứng xấu, hồi 18% HP & +25 Nộ toàn đội',
      ultMult: 2.35,
      ultIsAoe: true,
      ultEffect: 'cleanse_rage',
      passiveName: 'Thời Quang Linh Thú (Đặc Biệt)',
      passiveDesc: 'Khởi đầu có sẵn +55 Nộ & mỗi lượt tích thêm +20 Nộ từ dòng chảy Thời Gian.',
      passiveType: 'rage_boost',
    },
  },
];

export type UnitCombatClass = 'tank' | 'bruiser' | 'ranged' | 'support';

export interface CombatClassMeta {
  id: UnitCombatClass;
  name: string;        // Tên tu tiên: Huyền Giáp / Phá Quân / Linh Xạ / Linh Y
  roleLabel: string;   // Vai trò: Đỡ Đòn / Đấu Sĩ / Viễn Kích / Hỗ Trợ
  icon: string;
  line: 'front' | 'back';
  attackMode: 'melee' | 'ranged' | 'support';
  badgeClass: string;
  classPassiveName: string;
  classPassiveDesc: string;
}

export const COMBAT_CLASS_META: Record<UnitCombatClass, CombatClassMeta> = {
  tank: {
    id: 'tank',
    name: 'Huyền Giáp',
    roleLabel: 'Đỡ Đòn',
    icon: '🛡️',
    line: 'front',
    attackMode: 'melee',
    badgeClass: 'border-sky-400/55 bg-sky-950/70 text-sky-200',
    classPassiveName: 'Huyền Giáp Hộ Thể',
    classPassiveDesc: 'Khởi trận +15% HP Khiên, giảm 12% sát thương nhận & ưu tiên thu hút hỏa lực Tiền Tuyến.',
  },
  bruiser: {
    id: 'bruiser',
    name: 'Phá Quân',
    roleLabel: 'Đấu Sĩ',
    icon: '⚔️',
    line: 'front',
    attackMode: 'melee',
    badgeClass: 'border-amber-400/55 bg-amber-950/70 text-amber-200',
    classPassiveName: 'Phá Quân Chiến Ý',
    classPassiveDesc: 'Cận chiến xuyên thêm 15% DEF, hút 10% HP theo sát thương & +15% ATK khi HP dưới 50%.',
  },
  ranged: {
    id: 'ranged',
    name: 'Linh Xạ',
    roleLabel: 'Viễn Kích',
    icon: '🏹',
    line: 'back',
    attackMode: 'ranged',
    badgeClass: 'border-violet-400/55 bg-violet-950/70 text-violet-200',
    classPassiveName: 'Linh Xạ Xuyên Vân',
    classPassiveDesc: 'Đánh xa không cần áp sát, +12% Bạo Kích, +18% ST Bạo & +10% sát thương khi đứng Hậu Tuyến.',
  },
  support: {
    id: 'support',
    name: 'Linh Y',
    roleLabel: 'Hỗ Trợ',
    icon: '✨',
    line: 'back',
    attackMode: 'support',
    badgeClass: 'border-emerald-400/55 bg-emerald-950/70 text-emerald-200',
    classPassiveName: 'Linh Y Tế Thế',
    classPassiveDesc: 'Đánh xa bằng linh phù, +10 Nộ khởi trận; đánh thường hồi 5% HP đồng đội yếu nhất, chiêu thức cộng thêm +6% HP & Khiên.',
  },
};

export function getUnitCombatClass(
  nameOrSpecies: string,
  faction: 'NguThu' | 'CoSu'
): UnitCombatClass {
  const lower = (nameOrSpecies || '').toLowerCase();
  const matchNguThu = (): UnitCombatClass | null => {
    if (
      lower.includes('huyền quy') ||
      lower.includes('huyền vũ') ||
      lower.includes('trấn nhạc') ||
      lower.includes('sơn thần') ||
      lower.includes('thạch quy') ||
      lower.includes('hùng') ||
      lower.includes('kỳ lân')
    ) {
      return 'tank';
    }
    if (
      lower.includes('xuân thu') ||
      lower.includes('bạch trạch') ||
      lower.includes('thiên hồ') ||
      lower.includes('lộc')
    ) {
      return 'support';
    }
    if (
      lower.includes('phượng hoàng') ||
      lower.includes('chu tước') ||
      lower.includes('đại bằng') ||
      lower.includes('tiểu ưng') ||
      lower.includes('loan') ||
      lower.includes('hỏa hồ') ||
      lower.includes('tuyết hồ') ||
      lower.includes('linh hồ')
    ) {
      return 'ranged';
    }
    if (
      lower.includes('tổ long') ||
      lower.includes('thanh long') ||
      lower.includes('ứng long') ||
      lower.includes('bạch hổ') ||
      lower.includes('tiểu hổ') ||
      lower.includes('xích giao') ||
      lower.includes('thương lang') ||
      lower.includes('tiểu báo') ||
      lower.includes('linh miêu')
    ) {
      return 'bruiser';
    }
    return null;
  };
  const matchCoSu = (): UnitCombatClass | null => {
    if (
      lower.includes('huyền giáp') ||
      lower.includes('huyền quy') ||
      lower.includes('băng phách') ||
      lower.includes('bạch cốt') ||
      lower.includes('kim cang') ||
      lower.includes('thiết bì') ||
      lower.includes('thạch bì')
    ) {
      return 'tank';
    }
    if (
      lower.includes('luân hồi') ||
      lower.includes('xuân thu') ||
      lower.includes('tửu trùng') ||
      lower.includes('thanh liên') ||
      lower.includes('hoa ngọc') ||
      lower.includes('mộc linh')
    ) {
      return 'support';
    }
    if (
      lower.includes('hỗn độn') ||
      lower.includes('toàn lực dĩ phó') ||
      lower.includes('hắc trư') ||
      lower.includes('ám ảnh') ||
      lower.includes('kim nhận') ||
      lower.includes('hồng liên')
    ) {
      return 'bruiser';
    }
    if (
      lower.includes('túc mệnh') ||
      lower.includes('lôi đình') ||
      lower.includes('mộng điệp') ||
      lower.includes('nguyệt') ||
      lower.includes('độc xà') ||
      lower.includes('xích viêm') ||
      lower.includes('thanh phong') ||
      lower.includes('băng châm') ||
      lower.includes('hắc vụ') ||
      lower.includes('mị điệp')
    ) {
      return 'ranged';
    }
    return null;
  };

  if (faction === 'NguThu') {
    return matchNguThu() || matchCoSu() || 'bruiser';
  }
  return matchCoSu() || matchNguThu() || 'ranged';
}

export function getUnitSkillKit(
  nameOrSpecies: string,
  faction: 'NguThu' | 'CoSu',
  fallbackSkillName?: string
): UnitSkillKit {
  const lower = nameOrSpecies.toLowerCase();
  const list = faction === 'CoSu' ? GU_KITS : PET_KITS;
  const otherList = faction === 'CoSu' ? PET_KITS : GU_KITS;
  const found =
    list.find((item) => lower.includes(item.match)) ||
    otherList.find((item) => lower.includes(item.match));
  if (found) return found.kit;

  // Fallback chuẩn theo hệ phái & Class tu tiên (Huyền Giáp / Phá Quân / Linh Xạ / Linh Y)
  const combatClass = getUnitCombatClass(nameOrSpecies, faction);
  const isCoSu = faction === 'CoSu';

  if (combatClass === 'tank') {
    return {
      basicName: isCoSu ? 'Cổ Thuẫn Chấn' : 'Huyền Giáp Kích',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: fallbackSkillName || 'Huyền Giáp Hộ Thân',
      skillDesc: '135% ATK • Khiêu Khích hút 3 đòn + Thế Thủ (+35% DEF, Khiên 24% HP)',
      skillMult: 1.35,
      skillEffect: 'taunt_fortify',
      ultName: `${nameOrSpecies} • Kim Thân Trấn Nhạc`,
      ultDesc: '195% ATK toàn sân • Tăng +35% DEF & Khiên hộ thể toàn đội',
      ultMult: 1.95,
      ultIsAoe: true,
      ultEffect: 'buff_team_def',
      passiveName: 'Huyền Giáp Bất Phá',
      passiveDesc: 'Khởi đầu nhận khiên 20% HP & phản 25% sát thương khi bị đánh.',
      passiveType: 'thorns',
    };
  }

  if (combatClass === 'support') {
    return {
      basicName: isCoSu ? 'Linh Cổ Thanh Phù' : 'Linh Y Ngưng Quang',
      basicDesc: '100% ATK • Tích +35 Nộ',
      skillName: fallbackSkillName || 'Linh Phù Hồi Xuân',
      skillDesc: '135% ATK • Hồi 20% HP cho đồng đội yếu nhất',
      skillMult: 1.35,
      skillEffect: 'team_heal',
      ultName: `${nameOrSpecies} • Cửu Chuyển Tế Thế`,
      ultDesc: '205% ATK toàn sân • Thanh tẩy hiệu ứng xấu, hồi 18% HP & +25 Nộ toàn đội',
      ultMult: 2.05,
      ultIsAoe: true,
      ultEffect: 'cleanse_rage',
      passiveName: 'Sinh Cơ Vô Tận',
      passiveDesc: 'Đầu mỗi lượt tự động hồi 8% Max HP cho bản thân.',
      passiveType: 'regen',
    };
  }

  if (combatClass === 'ranged') {
    return {
      basicName: isCoSu ? 'Cổ Quang Tiễn' : 'Linh Xạ Lưu Tinh',
      basicDesc: '100% ATK đánh xa • Tích +35 Nộ',
      skillName: fallbackSkillName || 'Linh Tiễn Xuyên Giáp',
      skillDesc: '160% ATK • Bắn xuyên 50% phòng ngự mục tiêu',
      skillMult: 1.6,
      skillEffect: 'pierce',
      ultName: `${nameOrSpecies} • Vạn Tiễn Quy Tông`,
      ultDesc: '220% ATK toàn sân • Mưa linh tiễn xuyên giáp toàn đội địch',
      ultMult: 2.2,
      ultIsAoe: true,
      ultEffect: 'pierce',
      passiveName: 'Thiên Nhãn Xuyên Vân',
      passiveDesc: 'Tăng +25% tỉ lệ Bạo Kích và +25% sát thương Bạo Kích.',
      passiveType: 'crit_master',
    };
  }

  return {
    basicName: isCoSu ? 'Cổ Quang Trảm' : 'Phá Quân Trảm',
    basicDesc: '100% ATK • Tích +35 Nộ',
    skillName: fallbackSkillName || 'Phá Quân Liên Trảm',
    skillDesc: '160% ATK • Cận chiến hút 38% sát thương thành HP',
    skillMult: 1.6,
    skillEffect: 'lifesteal',
    ultName: `${nameOrSpecies} • Phá Trận Tuyệt Sát`,
    ultDesc: '225% ATK toàn sân • Càn quét và hút sinh lực toàn đội địch',
    ultMult: 2.25,
    ultIsAoe: true,
    ultEffect: 'lifesteal',
    passiveName: 'Chiến Hồn Phá Quân',
    passiveDesc: 'HP càng thấp sát thương càng tăng (tối đa +45% ATK).',
    passiveType: 'berserk',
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
  if (lower.includes('băng') || lower.includes('huyền quy') || lower.includes('huyền vũ') || lower.includes('loan') || lower.includes('bạch cốt')) {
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
  bonusEffect:
    | 'poison_lifesteal'
    | 'pierce_rage'
    | 'team_shield'
    | 'massive_nuke'
    | 'silence_break'
    | 'freeze_shield'
    | 'stun_pierce'
    | 'heal_cleanse';
  participantKeywords?: string[]; // Nếu có: chỉ những đơn vị khớp từ khóa mới tham gia đánh (VD: Song Cổ chỉ 2 con!)
  maxParticipants?: number;       // 2 cho Song Cổ, 3 cho Tam Cổ
}

export interface AssistPetAura {
  pct: number;
  flatAtk: number;
  flatDef: number;
  flatHp: number;
  summary: string;
}

/**
 * Tính buff chỉ số toàn đội từ Linh Thú Trận Vị Phụ Trợ (không ra sân)
 */
export function getAssistPetAura(
  pet?: { rarity?: string; atk: number; def: number; max_hp: number } | null
): AssistPetAura | null {
  if (!pet) return null;
  const pct =
    pet.rarity === 'UR' || pet.rarity === 'LR'
      ? 0.14
      : pet.rarity === 'SSR'
      ? 0.1
      : pet.rarity === 'SR'
      ? 0.07
      : 0.05;
  const flatAtk = Math.round(pet.atk * 0.15);
  const flatDef = Math.round(pet.def * 0.15);
  const flatHp = Math.round(pet.max_hp * 0.15);
  return {
    pct,
    flatAtk,
    flatDef,
    flatHp,
    summary: `+${Math.round(pct * 100)}% ATK/DEF/HP (+${flatAtk} Công, +${flatDef} Thủ, +${flatHp} HP)`,
  };
}

/**
 * Xác định Sát Chiêu Hợp Kích (Cổ Trùng Combo) hoặc Trận Pháp Hợp Kích (Linh Thú) khi có >= 2 đơn vị kích hoạt (gồm cả Trận Vị Phụ Trợ)
 */
export interface GuComboRecipe {
  id: string;
  tier: '3 Cổ' | '2 Cổ';
  requires: string;
  move: TeamComboMove;
  matches: (joined: string) => boolean;
}

export const GU_COMBO_RECIPES: GuComboRecipe[] = [
  // ==================== 8 TAM CỔ SÁT CHIÊU CHUẨN HÓA ====================
  {
    id: 'tam-ur-thien-menh-hon-don-luan-hoi',
    tier: '3 Cổ',
    requires: 'Túc Mệnh Tiên Cổ + Hỗn Độn Đế Hoàng + Vĩnh Hằng Luân Hồi',
    matches: (j) => j.includes('túc mệnh') && j.includes('hỗn độn') && j.includes('luân hồi'),
    move: {
      name: 'Tam Cổ UR: Hỗn Độn Túc Mệnh • Vĩnh Hằng Luân Hồi Trận',
      subtitle: 'Tiên Cổ Chí Tôn Sát Chiêu • Bộ 3 UR Huyền Thoại',
      desc: '360% ATK xuyên giáp tuyệt đối + Phá Giáp địch 2 lượt & Hồi 20% Max HP toàn đội!',
      mult: 3.6,
      vfxTheme: 'blood',
      bonusEffect: 'massive_nuke',
      participantKeywords: ['túc mệnh', 'hỗn độn', 'luân hồi'],
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ur2-ssr-chi-ton',
    tier: '3 Cổ',
    requires: '2 UR (Túc Mệnh / Hỗn Độn / Luân Hồi) + 1 SSR (Xuân Thu / Lôi Đình / Toàn Lực / Mộng Điệp / Băng Phách / Hồng Liên)',
    matches: (j) => {
      const urCount =
        (j.includes('túc mệnh') ? 1 : 0) +
        (j.includes('hỗn độn') ? 1 : 0) +
        (j.includes('luân hồi') ? 1 : 0);
      const hasSsr =
        j.includes('xuân thu') ||
        j.includes('lôi đình') ||
        j.includes('toàn lực') ||
        j.includes('mộng điệp') ||
        j.includes('băng phách') ||
        j.includes('hồng liên') ||
        j.includes('huyết lệ');
      return urCount >= 2 && hasSsr;
    },
    move: {
      name: 'Tam Cổ UR²×SSR: Vạn Cổ Thiên Uy Phá Trận',
      subtitle: 'Tam Cổ Liên Bậc 2 UR + 1 SSR • 300 Nộ',
      desc: '345% ATK toàn sân + Choáng toàn bộ phe địch 1 lượt + Buff Xuyên Giáp toàn đội 2 lượt!',
      mult: 3.45,
      vfxTheme: 'lightning',
      bonusEffect: 'stun_pierce',
      participantKeywords: ['túc mệnh', 'hỗn độn', 'luân hồi', 'xuân thu', 'lôi đình', 'toàn lực', 'mộng điệp', 'băng phách', 'hồng liên', 'huyết lệ'],
      maxParticipants: 3,
    },
  },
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
      subtitle: 'Khống Chế Thời Không • 300 Nộ',
      desc: '335% ATK toàn sân + Câm Lặng toàn bộ phe địch 1 lượt + Phá Giáp 2 lượt!',
      mult: 3.35,
      vfxTheme: 'time',
      bonusEffect: 'silence_break',
      participantKeywords: ['túc mệnh', 'xuân thu', 'mộng điệp', 'hư không'],
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ur-ssr-hon-don-loi-toan-luc',
    tier: '3 Cổ',
    requires: 'Hỗn Độn Đế Hoàng (UR) + Toàn Lực Dĩ Phó (SSR) + Lôi Đình Diệt Hồn (SSR)',
    matches: (j) => j.includes('hỗn độn') && j.includes('toàn lực') && j.includes('lôi đình'),
    move: {
      name: 'Tam Cổ UR×SSR²: Hỗn Độn Lôi Đình Toàn Lực Trận',
      subtitle: 'Chấn Động Toàn Sân • 300 Nộ',
      desc: '340% ATK toàn sân + Choáng phe địch 1 lượt + Buff Xuyên Giáp toàn đội 2 lượt!',
      mult: 3.4,
      vfxTheme: 'lightning',
      bonusEffect: 'stun_pierce',
      participantKeywords: ['hỗn độn', 'toàn lực', 'lôi đình'],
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
      name: 'Tam Cổ UR×SSR²: Luân Hồi Băng Huyết Tái Sinh Trận',
      subtitle: 'Thanh Tẩy & Nghịch Chuyển • 300 Nộ',
      desc: '325% ATK toàn sân + Thanh Tẩy toàn bộ debuff, Hồi 30% Max HP & Buff Công/Thủ 2 lượt!',
      mult: 3.25,
      vfxTheme: 'ice',
      bonusEffect: 'heal_cleanse',
      participantKeywords: ['luân hồi', 'hồng liên', 'huyết lệ', 'băng phách'],
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ssr-quang-am-loi-nguyet',
    tier: '3 Cổ',
    requires: 'Xuân Thu Thiền (SSR) + Lôi Đình Diệt Hồn (SSR) + Nguyệt Mang / Nguyệt Quang',
    matches: (j) => j.includes('xuân thu') && j.includes('lôi đình') && j.includes('nguyệt'),
    move: {
      name: 'Tam Cổ SSR: Quang Âm Lôi Nguyệt Phong Ấn Trận',
      subtitle: 'Câm Lặng & Phá Giáp • 300 Nộ',
      desc: '310% ATK toàn sân + Câm Lặng toàn bộ phe địch 1 lượt + Phá Giáp 2 lượt!',
      mult: 3.1,
      vfxTheme: 'lightning',
      bonusEffect: 'silence_break',
      participantKeywords: ['xuân thu', 'lôi đình', 'nguyệt'],
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-ssr-huyet-mong-van-doc',
    tier: '3 Cổ',
    requires: 'Hồng Liên Huyết Lệ (SSR) + (Mộng Điệp / Ám Ảnh) + Bích Độc Xà (SR)',
    matches: (j) =>
      (j.includes('hồng liên') || j.includes('huyết lệ')) &&
      (j.includes('mộng điệp') || j.includes('ám ảnh')) &&
      j.includes('bích độc'),
    move: {
      name: 'Tam Cổ SSR: Huyết Mộng Vạn Độc Thực Hồn',
      subtitle: 'Kịch Độc & Hút Máu • 300 Nộ',
      desc: '305% ATK toàn sân + Gắn Độc 3 lượt + Hút 35% sát thương hồi máu cho toàn đội!',
      mult: 3.05,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['hồng liên', 'huyết lệ', 'mộng điệp', 'ám ảnh', 'bích độc'],
      maxParticipants: 3,
    },
  },
  {
    id: 'tam-co-thu-ho-thanh-lien',
    tier: '3 Cổ',
    requires: '(Kim Cang / Thiết Bì / Thạch Bì) + (Bạch Cốt / Băng Phách / Mị Điệp) + (Thanh Liên / Mộc Linh)',
    matches: (j) =>
      (j.includes('kim cang') || j.includes('thiết bì') || j.includes('thạch bì')) &&
      (j.includes('bạch cốt') || j.includes('băng phách') || j.includes('mị điệp')) &&
      (j.includes('thanh liên') || j.includes('mộc linh')),
    move: {
      name: 'Tam Cổ Hộ Trận: Kim Cốt Thanh Liên Tuyết Vực',
      subtitle: 'Đóng Băng & Đại Hộ Thuẫn • 300 Nộ',
      desc: '275% ATK toàn sân + Đóng Băng địch 1 lượt + Dựng Khiên 30% Max HP cho toàn đội!',
      mult: 2.75,
      vfxTheme: 'ice',
      bonusEffect: 'freeze_shield',
      participantKeywords: ['kim cang', 'thiết bì', 'thạch bì', 'bạch cốt', 'băng phách', 'mị điệp', 'thanh liên', 'mộc linh'],
      maxParticipants: 3,
    },
  },

  // ==================== 12 SONG CỔ SÁT CHIÊU CHUẨN HÓA ====================
  {
    id: 'song-ur-tuc-menh-hon-don',
    tier: '2 Cổ',
    requires: 'Túc Mệnh Tiên Cổ (UR) + Hỗn Độn Đế Hoàng Cổ (UR)',
    matches: (j) => j.includes('túc mệnh') && j.includes('hỗn độn'),
    move: {
      name: 'Song Cổ UR: Túc Mệnh Hỗn Độn Trấn Ngục Trảm',
      subtitle: 'Choáng & Xuyên Giáp • 2 Cổ xuất kích',
      desc: '315% ATK toàn sân + Choáng phe địch 1 lượt + Buff Xuyên Giáp toàn đội 2 lượt!',
      mult: 3.15,
      vfxTheme: 'blood',
      bonusEffect: 'stun_pierce',
      participantKeywords: ['túc mệnh', 'hỗn độn'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-tuc-menh-luan-hoi',
    tier: '2 Cổ',
    requires: 'Túc Mệnh Tiên Cổ (UR) + Vĩnh Hằng Luân Hồi Cổ (UR)',
    matches: (j) => j.includes('túc mệnh') && j.includes('luân hồi'),
    move: {
      name: 'Song Cổ UR: Nhân Quả Luân Hồi Nghịch Chuyển',
      subtitle: 'Thanh Tẩy & Hồi Phục • 2 Cổ xuất kích',
      desc: '300% ATK toàn sân + Thanh Tẩy toàn bộ debuff, Hồi 30% HP & Buff Công/Thủ 2 lượt!',
      mult: 3.0,
      vfxTheme: 'time',
      bonusEffect: 'heal_cleanse',
      participantKeywords: ['túc mệnh', 'luân hồi'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-hon-don-luan-hoi',
    tier: '2 Cổ',
    requires: 'Hỗn Độn Đế Hoàng Cổ (UR) + Vĩnh Hằng Luân Hồi Cổ (UR)',
    matches: (j) => j.includes('hỗn độn') && j.includes('luân hồi'),
    move: {
      name: 'Song Cổ UR: Đế Hoàng Luân Hồi Cấm Chú',
      subtitle: 'Câm Lặng & Phá Giáp • 2 Cổ xuất kích',
      desc: '310% ATK toàn sân + Câm Lặng phe địch 1 lượt + Phá Giáp 2 lượt!',
      mult: 3.1,
      vfxTheme: 'blood',
      bonusEffect: 'silence_break',
      participantKeywords: ['hỗn độn', 'luân hồi'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-ssr-quang-am-mong',
    tier: '2 Cổ',
    requires: 'Túc Mệnh Tiên Cổ (UR) + (Xuân Thu Thiền / Hư Không Mộng Điệp SSR)',
    matches: (j) =>
      j.includes('túc mệnh') &&
      (j.includes('xuân thu') || j.includes('mộng điệp') || j.includes('hư không')),
    move: {
      name: 'Song Cổ UR×SSR: Thiên Mệnh Quang Âm Phong Ấn',
      subtitle: 'Câm Lặng & Phá Giáp • 2 Cổ xuất kích',
      desc: '300% ATK toàn sân + Câm Lặng địch 1 lượt + Phá Giáp 2 lượt!',
      mult: 3.0,
      vfxTheme: 'time',
      bonusEffect: 'silence_break',
      participantKeywords: ['túc mệnh', 'xuân thu', 'mộng điệp', 'hư không'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-ssr-hon-don-chien',
    tier: '2 Cổ',
    requires: 'Hỗn Độn Đế Hoàng (UR) + (Toàn Lực Dĩ Phó / Lôi Đình Diệt Hồn SSR)',
    matches: (j) => j.includes('hỗn độn') && (j.includes('toàn lực') || j.includes('lôi đình')),
    move: {
      name: 'Song Cổ UR×SSR: Hỗn Độn Bá Vương Lôi Kiếp',
      subtitle: 'Choáng & Xuyên Giáp • 2 Cổ xuất kích',
      desc: '305% ATK toàn sân + Choáng phe địch 1 lượt + Buff Xuyên Giáp toàn đội 2 lượt!',
      mult: 3.05,
      vfxTheme: 'lightning',
      bonusEffect: 'stun_pierce',
      participantKeywords: ['hỗn độn', 'toàn lực', 'lôi đình'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ur-ssr-luan-hoi-sinh-bang',
    tier: '2 Cổ',
    requires: 'Vĩnh Hằng Luân Hồi (UR) + (Hồng Liên Huyết Lệ / Băng Phách Tiên Cốt SSR)',
    matches: (j) =>
      j.includes('luân hồi') &&
      (j.includes('hồng liên') || j.includes('huyết lệ') || j.includes('băng phách')),
    move: {
      name: 'Song Cổ UR×SSR: Lục Đạo Băng Phong Hộ Thể',
      subtitle: 'Đóng Băng & Khiên Đội • 2 Cổ xuất kích',
      desc: '295% ATK toàn sân + Đóng Băng địch 1 lượt + Dựng Khiên 30% Max HP toàn đội!',
      mult: 2.95,
      vfxTheme: 'ice',
      bonusEffect: 'freeze_shield',
      participantKeywords: ['luân hồi', 'hồng liên', 'huyết lệ', 'băng phách'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ssr-loi-nguyet',
    tier: '2 Cổ',
    requires: 'Lôi Đình Diệt Hồn (SSR) + Nguyệt Quang / Nguyệt Mang (SR/R)',
    matches: (j) => j.includes('lôi đình') && j.includes('nguyệt'),
    move: {
      name: 'Song Cổ SSR×R: Lôi Nguyệt Áp Chế Thần Hồn',
      subtitle: 'Câm Lặng & Phá Giáp • 2 Cổ xuất kích',
      desc: '270% ATK toàn sân + Câm Lặng địch 1 lượt + Phá Giáp 2 lượt!',
      mult: 2.7,
      vfxTheme: 'lightning',
      bonusEffect: 'silence_break',
      participantKeywords: ['lôi đình', 'nguyệt'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ssr-bang-mong-ao-tuyet',
    tier: '2 Cổ',
    requires: 'Băng Phách Tiên Cốt (SSR) + (Xuân Thu / Mộng Điệp / Hàn Sương Mị Điệp / Băng Châm)',
    matches: (j) =>
      j.includes('băng phách') &&
      (j.includes('xuân thu') || j.includes('mộng điệp') || j.includes('mị điệp') || j.includes('băng châm')),
    move: {
      name: 'Song Cổ SSR: Cực Hàn Mộng Tuyết Ngưng Đọng',
      subtitle: 'Đóng Băng & Khiên • 2 Cổ xuất kích',
      desc: '265% ATK toàn sân + Đóng Băng phe địch 1 lượt + Dựng Khiên 30% Max HP toàn đội!',
      mult: 2.65,
      vfxTheme: 'ice',
      bonusEffect: 'freeze_shield',
      participantKeywords: ['băng phách', 'xuân thu', 'mộng điệp', 'mị điệp', 'băng châm'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-ssr-toan-luc-chien-y',
    tier: '2 Cổ',
    requires: 'Toàn Lực Dĩ Phó (SSR) + (Xuân Thu / Ám Ảnh / Hắc Trư / Kim Nhận)',
    matches: (j) =>
      j.includes('toàn lực') &&
      (j.includes('xuân thu') || j.includes('ám ảnh') || j.includes('hắc trư') || j.includes('kim nhận')),
    move: {
      name: 'Song Cổ SSR: Toàn Lực Phá Trận Xuyên Tâm',
      subtitle: 'Choáng & Xuyên Giáp • 2 Cổ xuất kích',
      desc: '275% ATK toàn sân + Choáng mục tiêu 1 lượt + Buff Xuyên Giáp toàn đội 2 lượt!',
      mult: 2.75,
      vfxTheme: 'blade',
      bonusEffect: 'stun_pierce',
      participantKeywords: ['toàn lực', 'xuân thu', 'ám ảnh', 'hắc trư', 'kim nhận'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-huyet-doc-thien',
    tier: '2 Cổ',
    requires: '(Hồng Liên / Bích Độc Xà) + (Xích Viêm / Hắc Vụ Độc / Tiểu Xà Độc / Thanh Liên)',
    matches: (j) =>
      ((j.includes('hồng liên') || j.includes('huyết lệ')) &&
        (j.includes('bích độc') || j.includes('hắc vụ') || j.includes('xích viêm') || j.includes('thanh liên'))) ||
      (j.includes('bích độc') && (j.includes('hắc vụ') || j.includes('tiểu xà') || j.includes('thanh liên'))),
    move: {
      name: 'Song Cổ: Huyết Độc Tịnh Hồn Phệ Huyết',
      subtitle: 'Kịch Độc & Hút Sinh Lực • 2 Cổ xuất kích',
      desc: '255% ATK toàn sân + Gắn Độc 3 lượt + Hút 35% sát thương hồi máu cả đội!',
      mult: 2.55,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
      participantKeywords: ['hồng liên', 'huyết lệ', 'bích độc', 'hắc vụ', 'xích viêm', 'tiểu xà', 'thanh liên'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-tan-thu-tuu-nguyet',
    tier: '2 Cổ',
    requires: 'Nguyệt Quang / Nguyệt Mang + (Tửu Trùng / Ám Ảnh / Xuân Thu / Thanh Phong / Kim Nhận)',
    matches: (j) =>
      j.includes('nguyệt') &&
      (j.includes('tửu') || j.includes('ám ảnh') || j.includes('xuân thu') || j.includes('thanh phong') || j.includes('kim nhận')),
    move: {
      name: 'Song Cổ Kinh Điển: Tửu Nguyệt Phá Giáp Hồi Nộ',
      subtitle: 'Xuyên Giáp & Bơm Nộ • 2 Cổ xuất kích',
      desc: '255% ATK xuyên giáp sâu + Hồi +35 Nộ & Buff Công +25% toàn đội 2 lượt!',
      mult: 2.55,
      vfxTheme: 'blade',
      bonusEffect: 'pierce_rage',
      participantKeywords: ['nguyệt', 'tửu', 'ám ảnh', 'xuân thu', 'thanh phong', 'kim nhận'],
      maxParticipants: 2,
    },
  },
  {
    id: 'song-kim-cot-ho-the',
    tier: '2 Cổ',
    requires: '(Kim Cang / Thiết Bì / Thạch Bì / Thanh Liên) + (Bạch Cốt / Băng Châm / Mộc Linh / Hoa Ngọc)',
    matches: (j) =>
      (j.includes('kim cang') || j.includes('thiết bì') || j.includes('thạch bì') || j.includes('thanh liên')) &&
      (j.includes('bạch cốt') || j.includes('băng châm') || j.includes('mộc linh') || j.includes('hoa ngọc')),
    move: {
      name: 'Song Cổ Hộ Thể: Kim Cốt Thảo Mộc Bất Hoại',
      subtitle: 'Khiên Đội & Phản Đòn • 2 Cổ xuất kích',
      desc: '245% ATK toàn sân + Dựng Khiên 35% Max HP + Tăng Thủ & Phản Đòn 2 lượt!',
      mult: 2.45,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
      participantKeywords: ['kim cang', 'thiết bì', 'thạch bì', 'thanh liên', 'bạch cốt', 'băng châm', 'mộc linh', 'hoa ngọc'],
      maxParticipants: 2,
    },
  },
];

/**
 * Trả về TẤT CẢ các Sát Chiêu Hợp Kích mà đội hình hiện tại kích hoạt được (bao gồm Cổ/Thú ở Trận Vị Phụ Trợ)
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
      desc: '380% ATK xuyên thủ tuyệt đối + Phá Giáp địch 2 lượt & Hồi 20% Max HP toàn đội!',
      mult: 3.8,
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
      subtitle: 'Choáng & Xuyên Giáp • 2 Thú',
      desc: '330% ATK toàn sân + Choáng phe địch 1 lượt + Buff Xuyên Giáp toàn đội 2 lượt!',
      mult: 3.3,
      vfxTheme: 'fire',
      bonusEffect: 'stun_pierce',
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
      subtitle: 'Câm Lặng & Phá Giáp • 2 Thú',
      desc: '320% ATK toàn sân + Câm Lặng toàn bộ phe địch 1 lượt + Phá Giáp 2 lượt!',
      mult: 3.2,
      vfxTheme: 'lightning',
      bonusEffect: 'silence_break',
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
      subtitle: 'Xuyên Giáp & Bơm Nộ • 2 Thú',
      desc: '305% ATK xuyên giáp + Hồi +35 Nộ & Buff Công +25% toàn đội 2 lượt!',
      mult: 3.05,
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
      name: 'Phượng Vũ Cửu Thiên Tái Sinh Trận',
      subtitle: 'Thanh Tẩy & Hồi Sinh • 2 Thú',
      desc: '295% ATK toàn sân + Thanh Tẩy toàn bộ debuff, Hồi 30% HP & Buff Công/Thủ 2 lượt!',
      mult: 2.95,
      vfxTheme: 'fire',
      bonusEffect: 'heal_cleanse',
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
      subtitle: 'Thanh Tẩy & Buff Toàn Diện • 2 Thú',
      desc: '280% ATK toàn sân + Thanh Tẩy debuff, Hồi 30% Max HP & Buff Công/Thủ 2 lượt!',
      mult: 2.8,
      vfxTheme: 'fire',
      bonusEffect: 'heal_cleanse',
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
      subtitle: 'Choáng & Xuyên Giáp • 2 Thú',
      desc: '275% ATK toàn sân + Choáng địch 1 lượt + Buff Xuyên Giáp toàn đội 2 lượt!',
      mult: 2.75,
      vfxTheme: 'lightning',
      bonusEffect: 'stun_pierce',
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
      name: 'Tứ Tượng Huyền Vũ Băng Giáp Trận',
      subtitle: 'Đóng Băng & Khiên • 2 Thú',
      desc: '255% ATK toàn sân + Đóng Băng địch 1 lượt + Dựng Khiên 30% Max HP toàn đội!',
      mult: 2.55,
      vfxTheme: 'ice',
      bonusEffect: 'freeze_shield',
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
      name: 'Sơn Lâm Bách Thú Hộ Trận',
      subtitle: 'Khiên Đội & Phản Chấn • 2 Thú',
      desc: '245% ATK toàn sân + Dựng Khiên 35% Max HP + Tăng Thủ & Phản Đòn 2 lượt!',
      mult: 2.45,
      vfxTheme: 'blade',
      bonusEffect: 'team_shield',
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
  if (lower.includes('băng') || lower.includes('huyền quy') || lower.includes('huyền vũ') || lower.includes('loan') || lower.includes('tửu') || lower.includes('thủy')) {
    return 'Thuy';
  }
  if (lower.includes('độc') || lower.includes('mộc') || lower.includes('lộc') || lower.includes('xuân thu') || lower.includes('thanh liên')) {
    return 'Moc';
  }
  if (lower.includes('hùng') || lower.includes('thổ') || lower.includes('trấn nhạc') || lower.includes('huyền giáp') || lower.includes('bạch cốt') || lower.includes('thiết bì') || lower.includes('toàn lực')) {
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
  rarity?: string;
  atk: number;
  def: number;
  hp: number;
  cp: number;
}

export interface SquadRecommendation {
  unitIds: string[];       // Đã sắp xếp tối ưu: [0..1]=Tiền Tuyến (Huyền Giáp / Phá Quân), [2..3]=Hậu Tuyến (Linh Xạ / Linh Y)
  unitNames: string[];
  unitClasses?: UnitCombatClass[];
  assistId?: string | null;
  assistName?: string | null;
  assistReason?: string | null;
  comboLabels: string[];
  totalCp: number;
  score: number;
}

export function suggestBestComboSquads(
  allUnits: SquadCandidateUnit[],
  faction: 'NguThu' | 'CoSu',
  maxSlots: number = 4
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
    .slice(0, 11);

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
  } else if (pickSize === 3) {
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        for (let k = j + 1; k < pool.length; k++) {
          combosToEval.push([pool[i], pool[j], pool[k]]);
        }
      }
    }
  } else {
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        for (let k = j + 1; k < pool.length; k++) {
          for (let l = k + 1; l < pool.length; l++) {
            combosToEval.push([pool[i], pool[j], pool[k], pool[l]]);
          }
        }
      }
    }
  }

  const orderOptimalSlots = (units: SquadCandidateUnit[]): SquadCandidateUnit[] => {
    if (units.length <= 1) return units;
    const rem = [...units];
    const tankScore = (u: SquadCandidateUnit) => {
      const cls = getUnitCombatClass(u.name, faction);
      return (cls === 'tank' ? 100000 : cls === 'bruiser' ? 40000 : 0) + u.def * 2.2 + u.hp * 0.35;
    };
    const bruiserScore = (u: SquadCandidateUnit) => {
      const cls = getUnitCombatClass(u.name, faction);
      return (cls === 'bruiser' ? 100000 : cls === 'tank' ? 40000 : 0) + u.atk * 1.5 + u.hp * 0.25;
    };
    const rangedScore = (u: SquadCandidateUnit) => {
      const cls = getUnitCombatClass(u.name, faction);
      return (cls === 'ranged' ? 100000 : cls === 'bruiser' ? 20000 : 0) + u.atk * 2.0;
    };
    const supportScore = (u: SquadCandidateUnit) => {
      const cls = getUnitCombatClass(u.name, faction);
      return (cls === 'support' ? 100000 : cls === 'ranged' ? 25000 : 0) + u.cp;
    };

    const pickByScore = (scorer: (u: SquadCandidateUnit) => number) => {
      rem.sort((a, b) => scorer(b) - scorer(a));
      return rem.shift()!;
    };

    // Slot 0: Tiền Tuyến I (ưu tiên Đỡ Đòn - Huyền Giáp)
    const slot0 = pickByScore(tankScore);
    if (rem.length === 0) return [slot0];
    // Slot 1: Tiền Tuyến II (ưu tiên Đấu Sĩ - Phá Quân)
    const slot1 = pickByScore(bruiserScore);
    if (rem.length === 0) return [slot0, slot1];
    // Slot 2: Hậu Tuyến I (ưu tiên Viễn Kích - Linh Xạ)
    const slot2 = pickByScore(rangedScore);
    if (rem.length === 0) return [slot0, slot1, slot2];
    // Slot 3: Hậu Tuyến II (ưu tiên Hỗ Trợ - Linh Y)
    const slot3 = pickByScore(supportScore);
    return [slot0, slot1, slot2, slot3, ...rem];
  };

  const scoreClassBalance = (ordered: SquadCandidateUnit[]): number => {
    const classes = ordered.map((u) => getUnitCombatClass(u.name, faction));
    const hasTank = classes.includes('tank');
    const hasBruiser = classes.includes('bruiser');
    const hasRanged = classes.includes('ranged');
    const hasSupport = classes.includes('support');
    let cs = 0;
    if (hasTank) cs += 1800;
    if (hasBruiser) cs += 1400;
    if (hasTank && hasBruiser) cs += 1200; // Tiền tuyến vững chắc gồm Đỡ Đòn + Đấu Sĩ
    if (hasRanged) cs += 1100;
    if (hasSupport) cs += 1100;
    // Thưởng thêm nếu đúng class đứng đúng tuyến (Slot 0-1: Đỡ Đòn / Đấu Sĩ, Slot 2-3: Viễn Kích / Hỗ Trợ)
    if (ordered[0] && (classes[0] === 'tank' || classes[0] === 'bruiser')) cs += 500;
    if (ordered[1] && (classes[1] === 'bruiser' || classes[1] === 'tank')) cs += 450;
    if (ordered[2] && classes[2] === 'ranged') cs += 350;
    if (ordered[3] && classes[3] === 'support') cs += 350;
    return cs;
  };

  const scoreSquadOnly = (names: string[]): { baseScore: number; labels: string[] } => {
    if (faction === 'CoSu') {
      const moves = resolveAllTeamCombos(names, 'CoSu');
      const labels = moves.map((m) => m.name);
      let sc = 0;
      for (const m of moves) {
        const isThree = m.maxParticipants !== 2;
        sc += (isThree ? 4200 : 1900) + m.mult * 500;
      }
      return { baseScore: sc, labels };
    } else {
      const bonds = resolvePetGuardianBonds(names);
      const combos = resolveAllTeamCombos(names, 'NguThu');
      const labels = [...combos.map((c) => c.name), ...bonds.map((b) => `${b.icon} ${b.name}`)];
      let sc = 0;
      for (const c of combos) {
        sc += (c.maxParticipants === 3 ? 3000 : 1600) + c.mult * 400;
      }
      for (const b of bonds) {
        sc += 2200 + (b.atkPct + b.hpPct + b.defPct + b.skillMultBonus) * 3200;
      }
      return { baseScore: sc, labels };
    }
  };

  const scored: SquadRecommendation[] = combosToEval.map((group) => {
    const ordered = orderOptimalSlots(group);
    const names = ordered.map((u) => u.name);
    const unitClasses = ordered.map((u) => getUnitCombatClass(u.name, faction));
    const classBalanceBonus = scoreClassBalance(ordered);
    const groupIds = new Set(ordered.map((u) => u.id));
    const totalCp = ordered.reduce((s, u) => s + u.cp, 0);
    const onFieldEval = scoreSquadOnly(names);

    const remainingPool = pool.filter((u) => !groupIds.has(u.id));
    let bestAssist: SquadCandidateUnit | null = null;
    let bestFullScore = totalCp * 0.25 + onFieldEval.baseScore + classBalanceBonus;
    let bestLabels = onFieldEval.labels;
    let bestReason: string | null = null;

    for (const cand of remainingPool) {
      const withAssistNames = [...names, cand.name];
      const evalWithAssist = scoreSquadOnly(withAssistNames);
      let assistExtra = 0;
      const reasonParts: string[] = [];

      const extraCount = Math.max(0, evalWithAssist.labels.length - onFieldEval.labels.length);
      if (faction === 'CoSu') {
        assistExtra += cand.atk * 1.8 + cand.cp * 0.08;
        if (extraCount > 0) {
          reasonParts.push(`Mở thêm +${extraCount} Sát Chiêu`);
        } else {
          reasonParts.push('Cộng hưởng ATK Sát Chiêu');
        }
      } else {
        const aura = getAssistPetAura({
          rarity: cand.rarity,
          atk: cand.atk,
          def: cand.def,
          max_hp: cand.hp,
        });
        if (aura) {
          assistExtra += aura.pct * 12000 + (aura.flatAtk + aura.flatDef) * 4;
          reasonParts.push(`Aura +${Math.round(aura.pct * 100)}% Toàn Đội`);
        }
        if (extraCount > 0) {
          reasonParts.push(`Mở thêm +${extraCount} Trận Pháp/Hộ Mệnh`);
        }
      }

      const fullScore = totalCp * 0.25 + evalWithAssist.baseScore + classBalanceBonus + assistExtra;
      if (fullScore > bestFullScore || !bestAssist) {
        bestFullScore = fullScore;
        bestAssist = cand;
        bestLabels = evalWithAssist.labels;
        bestReason = reasonParts.join(' • ');
      }
    }

    return {
      unitIds: ordered.map((u) => u.id),
      unitNames: names,
      unitClasses,
      assistId: bestAssist?.id || null,
      assistName: bestAssist?.name || null,
      assistReason: bestReason,
      comboLabels: bestLabels,
      totalCp: totalCp + (bestAssist ? Math.round(bestAssist.cp * 0.25) : 0),
      score: bestFullScore,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  // Chọn tối đa 3 đội hình đề xuất đa dạng (khác nhau ít nhất 1 vị trí chính hoặc phụ trợ)
  const top: SquadRecommendation[] = [];
  const seenSig = new Set<string>();
  for (const rec of scored) {
    const sig = `${[...rec.unitIds].sort().join('|')}::${rec.assistId || ''}`;
    if (seenSig.has(sig)) continue;
    seenSig.add(sig);
    top.push(rec);
    if (top.length >= 3) break;
  }
  return top;
}

/** Tính Nộ tiêu hao cho Skill 2 (50–70 Nộ) & Đại Chiêu Ulti (100–125 Nộ) tùy sức mạnh chiêu thức & phẩm chất. */
export function getUnitRageCosts(
  kit: UnitSkillKit,
  rarity: string = 'R'
): { skill2Cost: number; ultiCost: number } {
  let skill2 = 50;
  if (['silence', 'revive_heal', 'cleanse_rage', 'detonate_dot'].includes(kit.skillEffect)) {
    skill2 += 10;
  } else if (
    [
      'team_heal',
      'shield_strike',
      'taunt_fortify',
      'fortify_stance',
      'buff_team_atk',
      'buff_team_def',
      'buff_team_pierce',
      'rage_drain',
      'counter_stance',
      'poison',
      'pierce',
    ].includes(kit.skillEffect)
  ) {
    skill2 += 5;
  }
  if ((kit.skillMult || 0) >= 1.65) skill2 += 5;
  if (rarity === 'UR' || rarity === 'LR') skill2 += 5;
  const skill2Cost = Math.min(70, Math.max(50, skill2));

  let ulti = 100;
  if (rarity === 'SR') ulti += 5;
  else if (rarity === 'SSR') ulti += 10;
  else if (rarity === 'UR' || rarity === 'LR') ulti += 15;

  if (
    kit.ultIsAoe ||
    ['revive_heal', 'silence', 'rage_drain', 'cleanse_rage', 'detonate_dot'].includes(kit.ultEffect)
  ) {
    ulti += 5;
  }
  if ((kit.ultMult || 0) >= 2.55) ulti += 5;
  const ultiCost = Math.min(125, Math.max(100, ulti));

  return { skill2Cost, ultiCost };
}
