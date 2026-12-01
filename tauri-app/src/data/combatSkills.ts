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

  const petMoves: TeamComboMove[] = [];
  if (joined.includes('chu tước') && (joined.includes('thanh long') || joined.includes('ứng long'))) {
    petMoves.push({
      name: 'Long Phượng Trình Tường Trận',
      subtitle: 'Thánh Thú Hợp Kích • Chính Đạo',
      desc: 'Lôi đình & Niết Bàn hỏa hợp nhất gây 290% ATK toàn sân + Hồi 25% HP toàn đội!',
      mult: 2.9,
      vfxTheme: 'fire',
      bonusEffect: 'poison_lifesteal',
    });
  }
  if (joined.includes('huyền quy') || joined.includes('kỳ lân')) {
    petMoves.push({
      name: 'Tứ Tượng Hộ Pháp Trận',
      subtitle: 'Linh Thú Trận Pháp • Thủ Công Toàn Diện',
      desc: 'Gây 255% ATK toàn sân + Dựng khiên hộ thể 35% Max HP cho toàn đội Linh Thú!',
      mult: 2.55,
      vfxTheme: 'ice',
      bonusEffect: 'team_shield',
    });
  }
  if (petMoves.length > 0) return petMoves;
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

export function resolvePetGuardianBonds(petNames: string[]): PetGuardianBond[] {
  if (petNames.length < 2) return [];
  const lowers = petNames.map((n) => n.toLowerCase());
  const has = (kw: string) => lowers.some((n) => n.includes(kw));
  const bonds: PetGuardianBond[] = [];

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
