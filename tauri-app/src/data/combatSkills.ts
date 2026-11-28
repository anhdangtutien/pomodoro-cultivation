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
}

/**
 * Xác định Sát Chiêu Hợp Kích (Cổ Trùng Combo) hoặc Trận Pháp Hợp Kích (Linh Thú) khi có >= 2 đơn vị ra sân
 */
export function resolveTeamCombo(
  unitNames: string[],
  faction: 'NguThu' | 'CoSu'
): TeamComboMove | null {
  if (unitNames.length < 2) return null;
  const joined = unitNames.join(' ').toLowerCase();

  if (faction === 'CoSu') {
    if (joined.includes('xuân thu') && joined.includes('toàn lực')) {
      return {
        name: 'Quang Âm Toàn Lực Sát Chiêu',
        subtitle: 'Sát Chiêu Tiên Phôi • Hợp Kích Cổ Trùng',
        desc: 'Đóng băng dòng thời gian & giáng đòn 295% ATK xuyên giáp toàn sân!',
        mult: 2.95,
        vfxTheme: 'time',
        bonusEffect: 'massive_nuke',
      };
    }
    if ((joined.includes('hồng liên') || joined.includes('huyết')) && joined.includes('độc')) {
      return {
        name: 'Huyết Độc Thực Thiên Trận',
        subtitle: 'Sát Chiêu Ma Đạo • Hợp Kích Cổ Trùng',
        desc: 'Gây 265% ATK toàn sân + Gắn Độc 3 lượt + Hút 35% sát thương hồi cả đội!',
        mult: 2.65,
        vfxTheme: 'blood',
        bonusEffect: 'poison_lifesteal',
      };
    }
    if (joined.includes('nguyệt') && joined.includes('tửu')) {
      return {
        name: 'Tửu Nguyệt Liên Hoàn Trảm',
        subtitle: 'Sát Chiêu Kinh Điển • Hợp Kích Cổ Trùng',
        desc: 'Chém sóng trăng 270% ATK xuyên 60% giáp + Hồi +30 Nộ cho toàn đội!',
        mult: 2.7,
        vfxTheme: 'blade',
        bonusEffect: 'pierce_rage',
      };
    }
    if (joined.includes('băng') && (joined.includes('bạch cốt') || joined.includes('thiết bì'))) {
      return {
        name: 'Hàn Cốt Bất Diệt Trận',
        subtitle: 'Sát Chiêu Phòng Thủ • Hợp Kích Cổ Trùng',
        desc: 'Đóng băng 250% ATK toàn sân + Dựng khiên 35% Max HP cho cả đội hình!',
        mult: 2.5,
        vfxTheme: 'ice',
        bonusEffect: 'team_shield',
      };
    }
    return {
      name: 'Vạn Cổ Quy Tông Sát Chiêu',
      subtitle: `Sát Chiêu Hợp Kích • ${unitNames.length} Cổ Trùng`,
      desc: 'Cả đội Cổ Trùng đồng loạt phóng thích chân nguyên, gây 260% ATK toàn sân & gắn Độc!',
      mult: 2.6,
      vfxTheme: 'blood',
      bonusEffect: 'poison_lifesteal',
    };
  }

  // Tu Sĩ — Trận Pháp Linh Thú
  if (joined.includes('chu tước') && (joined.includes('thanh long') || joined.includes('ứng long'))) {
    return {
      name: 'Long Phượng Trình Tường Trận',
      subtitle: 'Thánh Thú Hợp Kích • Chính Đạo',
      desc: 'Lôi đình & Niết Bàn hỏa hợp nhất gây 290% ATK toàn sân + Hồi 25% HP toàn đội!',
      mult: 2.9,
      vfxTheme: 'fire',
      bonusEffect: 'poison_lifesteal',
    };
  }
  if (joined.includes('huyền quy') || joined.includes('kỳ lân')) {
    return {
      name: 'Tứ Tượng Hộ Pháp Trận',
      subtitle: 'Linh Thú Trận Pháp • Thủ Công Toàn Diện',
      desc: 'Gây 255% ATK toàn sân + Dựng khiên hộ thể 35% Max HP cho toàn đội Linh Thú!',
      mult: 2.55,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
    };
  }
  return {
    name: 'Tam Tài Linh Thú Hợp Kích',
    subtitle: `Trận Pháp Hợp Kích • ${unitNames.length} Linh Thú`,
    desc: 'Hội tụ linh khí đội hình giáng Thiên Lôi 265% ATK xuyên giáp toàn sân!',
    mult: 2.65,
    vfxTheme: 'lightning',
    bonusEffect: 'pierce_rage',
  };
}
