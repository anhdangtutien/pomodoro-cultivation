import { Faction } from '../types';

export interface ArtAsset {
  src: string;
  filter?: string;
}

export interface CharacterAvatarOption {
  id: string;
  name: string;
  title: string;
  gender: 'male' | 'female';
  factionHint: Faction;
  src: string;
  filter?: string;
  unlockChapter: number;
  unlockLabel: string;
}

export const CHARACTER_AVATARS: CharacterAvatarOption[] = [
  {
    id: 'pham-nhan-nam',
    name: 'Ngoại Môn Nam Đệ Tử',
    title: 'Phàm Nhân Sơ Nhập',
    gender: 'male',
    factionHint: 'NguThu',
    src: '/assets/char-starter-male.jpg',
    unlockChapter: 0,
    unlockLabel: 'Khởi đầu (Mặc định)',
  },
  {
    id: 'pham-nhan-nu',
    name: 'Ngoại Môn Nữ Đệ Tử',
    title: 'Phàm Nhân Sơ Nhập',
    gender: 'female',
    factionHint: 'CoSu',
    src: '/assets/char-starter-female.jpg',
    unlockChapter: 0,
    unlockLabel: 'Khởi đầu (Mặc định)',
  },
  {
    id: 'thanh-y-tien-tu',
    name: 'Thanh Y Tiên Tử',
    title: 'Chính Đạo Thanh Liên',
    gender: 'female',
    factionHint: 'NguThu',
    src: '/assets/char-nguthu.jpg',
    unlockChapter: 2,
    unlockLabel: 'Vượt Chương 1 • Ải 2',
  },
  {
    id: 'hac-y-co-su',
    name: 'Hắc Y Cổ Sư',
    title: 'Ma Đạo Huyền Bào',
    gender: 'male',
    factionHint: 'CoSu',
    src: '/assets/char-cosu.jpg',
    unlockChapter: 4,
    unlockLabel: 'Vượt Chương 1 • Ải 4',
  },
  {
    id: 'kiem-ton-bach-y',
    name: 'Lăng Tiêu Kiếm Tôn',
    title: 'Bạch Y Kiếm Đạo',
    gender: 'male',
    factionHint: 'NguThu',
    src: '/assets/char-kiem-ton-male.jpg',
    unlockChapter: 6,
    unlockLabel: 'Vượt Chương 1 • Ải 6',
  },
  {
    id: 'huyet-nguyet-nu-hoang',
    name: 'Huyết Nguyệt Nữ Đế',
    title: 'Ma Tôn Khuynh Thành',
    gender: 'female',
    factionHint: 'CoSu',
    src: '/assets/char-ma-nu-female.jpg',
    unlockChapter: 6,
    unlockLabel: 'Vượt Chương 1 • Ải 6',
  },
  {
    id: 'huyen-ma-lao-to',
    name: 'Huyết Hải Ma Tổ',
    title: 'Cửu U Ma Đế',
    gender: 'male',
    factionHint: 'CoSu',
    src: '/assets/boss-ma-tu.jpg',
    unlockChapter: 8,
    unlockLabel: 'Vượt Chương 1 • Ải 8',
  },
  {
    id: 'thien-dinh-kim-tien',
    name: 'Thiên Đình Kim Tiên',
    title: 'Chí Tôn Thánh Đế',
    gender: 'male',
    factionHint: 'NguThu',
    src: '/assets/boss-thien-dinh-tien.jpg',
    unlockChapter: 10,
    unlockLabel: 'Hoàn Thành Chương 1 (Ải 10)',
  },
];

export function isCharacterAvatarUnlocked(
  avatar: CharacterAvatarOption,
  chaptersCompleted: number = 0,
  currentAvatarId?: string
): boolean {
  if (avatar.unlockChapter <= 0) return true;
  if (currentAvatarId && avatar.id === currentAvatarId) return true;
  return chaptersCompleted >= avatar.unlockChapter;
}

export function getCharacterAvatar(faction: Faction, avatarId?: string): CharacterAvatarOption {
  if (avatarId) {
    const found = CHARACTER_AVATARS.find((a) => a.id === avatarId);
    if (found) return found;
  }
  return faction === 'NguThu' ? CHARACTER_AVATARS[0] : CHARACTER_AVATARS[1];
}

export interface SanctuaryBgOption {
  id: string;
  name: string;
  src: string;
  factionHint?: Faction;
}

export const SANCTUARY_BACKGROUNDS: SanctuaryBgOption[] = [
  { id: 'dong-phu', name: 'Động Phủ Thanh Vân', src: '/assets/dong-phu-bg.jpg', factionHint: 'NguThu' },
  { id: 'co-quang', name: 'Không Khiếu Cổ Động', src: '/assets/co-quang-bg.jpg', factionHint: 'CoSu' },
  { id: 'lien-hoa', name: 'Liên Hoa Tiên Cảnh', src: '/assets/home-lien-hoa-tien-canh.jpg' },
  { id: 'van-hai', name: 'Cửu Thiên Vân Hải', src: '/assets/home-cuu-thien-van-hai.jpg' },
  { id: 'co-dien', name: 'Huyền Âm Cổ Điện', src: '/assets/home-huyen-am-co-dien.jpg' },
];

export function getSanctuaryBg(faction: Faction): string {
  return faction === 'NguThu' ? '/assets/dong-phu-bg.jpg' : '/assets/co-quang-bg.jpg';
}

export interface PentagonSlotPosition {
  left: number;
  top: number;
  bubbleBelow?: boolean;
}

export function getPentagonSlotPositions(count: number): PentagonSlotPosition[] {
  if (count <= 1) {
    return [{ left: 50, top: 54 }];
  }
  if (count === 2) {
    return [
      { left: 34, top: 54 },
      { left: 66, top: 54 },
    ];
  }
  if (count === 3) {
    return [
      { left: 50, top: 24, bubbleBelow: true },
      { left: 26, top: 72 },
      { left: 74, top: 72 },
    ];
  }
  if (count === 4) {
    return [
      { left: 50, top: 20, bubbleBelow: true },
      { left: 20, top: 52 },
      { left: 80, top: 52 },
      { left: 50, top: 80 },
    ];
  }
  return [
    { left: 50, top: 18, bubbleBelow: true },
    { left: 19, top: 44 },
    { left: 81, top: 44 },
    { left: 31, top: 79 },
    { left: 69, top: 79 },
  ];
}

export function getPetArt(name: string, evolutionStage?: number, allowCrossFallback: boolean = true): ArtAsset {
  const lower = name.toLowerCase();
  const isEvolved =
    (evolutionStage !== undefined && evolutionStage >= 1) ||
    lower.includes('giác tỉnh') ||
    lower.includes('thần hóa');
  const evoBoost = isEvolved ? ' brightness(1.14) contrast(1.1) saturate(1.32)' : '';

  // Đặc biệt: Xuân Thu Thiền hóa thân Thời Quang Linh Thú
  if (lower.includes('xuân thu')) {
    return isEvolved
      ? { src: '/assets/gu-xuan-thu-evo.jpg', filter: 'saturate(1.18) brightness(1.06)' }
      : { src: '/assets/gu-xuan-thu.jpg', filter: 'saturate(1.15) brightness(1.06)' };
  }

  // Hỗ trợ đồng hành từ Luyện Cổ nghịch chuyển sang Ngự Thú
  if (
    allowCrossFallback &&
    (lower.includes('cổ') ||
      lower.includes('túc mệnh') ||
      lower.includes('hỗn độn đ') ||
      lower.includes('luân hồi') ||
      lower.includes('tửu trùng') ||
      lower.includes('độc xà') ||
      lower.includes('hồng liên') ||
      lower.includes('nguyệt') ||
      lower.includes('thiết bì') ||
      lower.includes('bạch cốt') ||
      lower.includes('hoa ngọc') ||
      lower.includes('mộng điệp') ||
      lower.includes('thanh liên') ||
      lower.includes('băng phách') ||
      lower.includes('băng châm') ||
      lower.includes('xích viêm') ||
      lower.includes('kim cang') ||
      lower.includes('thạch bì') ||
      lower.includes('hắc trư') ||
      lower.includes('mộc linh dưỡng') ||
      lower.includes('kim nhận') ||
      lower.includes('hắc vụ'))
  ) {
    return getGuArt(name, evolutionStage, false);
  }

  // ==================== 3 LINH THÚ UR CHÍ TÔN ====================
  if (lower.includes('tổ long')) {
    return {
      src: '/assets/pet-to-long.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.38) contrast(1.12)' : undefined,
    };
  }
  if (lower.includes('phượng hoàng') || lower.includes('bất tử')) {
    return {
      src: '/assets/pet-phuong-hoang.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.38) contrast(1.12)' : undefined,
    };
  }
  if (lower.includes('bạch trạch')) {
    return {
      src: '/assets/pet-bach-trach.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.38) contrast(1.12)' : undefined,
    };
  }

  // Biến thể đổi màu của các Linh Thú R / SR mới (xào lại artwork R/SR với sắc tố nguyên tố riêng)
  if (lower.includes('kim giáp') || lower.includes('huyền hùng')) {
    return { src: '/assets/pet-son-hung.jpg', filter: `sepia(0.45) saturate(2.1) hue-rotate(-10deg) brightness(1.12)${evoBoost}` };
  }
  if (lower.includes('tử điện') && lower.includes('loan')) {
    return { src: '/assets/pet-dai-bang.jpg', filter: `hue-rotate(255deg) saturate(1.45) contrast(1.08)${evoBoost}` };
  }
  if (lower.includes('thanh phong') && lower.includes('hồ')) {
    return { src: '/assets/pet-hoa-ho.jpg', filter: `hue-rotate(115deg) saturate(1.3) brightness(1.06)${evoBoost}` };
  }
  if (lower.includes('xích hỏa') && lower.includes('lộc')) {
    return { src: '/assets/pet-linh-loc.jpg', filter: `hue-rotate(-85deg) saturate(1.6) brightness(1.08)${evoBoost}` };
  }
  if (lower.includes('băng sương') && lower.includes('hùng')) {
    return { src: '/assets/pet-son-hung.jpg', filter: `hue-rotate(175deg) saturate(1.35) brightness(1.14)${evoBoost}` };
  }
  if (lower.includes('kim phong') && lower.includes('ưng')) {
    return { src: '/assets/pet-dai-bang.jpg', filter: `hue-rotate(18deg) saturate(1.5) brightness(1.12)${evoBoost}` };
  }
  if (lower.includes('bích ngọc') && lower.includes('quy')) {
    return { src: '/assets/pet-huyen-quy.jpg', filter: `hue-rotate(-75deg) saturate(1.5) brightness(1.08)${evoBoost}` };
  }
  if (lower.includes('huyết nha') && lower.includes('hổ')) {
    return { src: '/assets/pet-bach-ho.jpg', filter: `hue-rotate(-45deg) sepia(0.35) saturate(2.2) contrast(1.1)${evoBoost}` };
  }

  // Phoenix / Bird types (có ảnh Dạng Tiến Hóa Thần Hóa riêng!)
  if (lower.includes('chu tước')) {
    return isEvolved
      ? { src: '/assets/pet-chu-tuoc-evo.jpg' }
      : { src: '/assets/pet-chu-tuoc.jpg' };
  }
  if (lower.includes('kim sí') || lower.includes('đại bằng')) {
    return { src: '/assets/pet-dai-bang.jpg', filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('băng loan') || lower.includes('thanh loan')) {
    return { src: '/assets/pet-dai-bang.jpg', filter: `hue-rotate(165deg) saturate(1.15)${evoBoost}` };
  }
  // Dragon / Qilin types (có ảnh Dạng Tiến Hóa Thần Hóa riêng!)
  if (lower.includes('thanh long')) {
    return isEvolved
      ? { src: '/assets/pet-thanh-long-evo.jpg' }
      : { src: '/assets/pet-thanh-long.jpg' };
  }
  if (lower.includes('ứng long') || lower.includes('tử điện')) {
    return isEvolved
      ? { src: '/assets/pet-thanh-long-evo.jpg', filter: 'hue-rotate(65deg) saturate(1.25)' }
      : { src: '/assets/pet-thanh-long.jpg', filter: 'hue-rotate(75deg) saturate(1.3)' };
  }
  if (lower.includes('kỳ lân')) {
    return { src: '/assets/pet-ky-lan.jpg', filter: isEvolved ? 'brightness(1.15) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('huyết long') || lower.includes('xích giao')) {
    return { src: isEvolved ? '/assets/pet-thanh-long-evo.jpg' : '/assets/pet-thanh-long.jpg', filter: `hue-rotate(155deg) saturate(1.35)${evoBoost}` };
  }
  // Turtle / Bear / Deer / Earth defense types
  if (lower.includes('huyền quy') || lower.includes('huyền vũ')) {
    return { src: '/assets/pet-huyen-quy.jpg', filter: isEvolved ? 'brightness(1.15) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('sơn hùng') || lower.includes('bá hạ') || lower.includes('thạch')) {
    return { src: '/assets/pet-son-hung.jpg', filter: isEvolved ? 'brightness(1.15) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('mộc linh') || lower.includes('linh lộc')) {
    return { src: '/assets/pet-linh-loc.jpg', filter: isEvolved ? 'brightness(1.15) saturate(1.35) contrast(1.1)' : undefined };
  }
  // Tiger / Cat / Wolf types
  if (lower.includes('bạch hổ')) {
    return { src: '/assets/pet-bach-ho.jpg', filter: isEvolved ? 'brightness(1.15) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('linh miêu') || lower.includes('lôi báo') || lower.includes('lôi miêu') || lower.includes('báo')) {
    return { src: '/assets/pet-bach-ho.jpg', filter: `hue-rotate(200deg) saturate(1.3)${evoBoost}` };
  }
  if (lower.includes('u minh lang') || lower.includes('thương lang')) {
    return { src: '/assets/pet-bach-ho.jpg', filter: `hue-rotate(245deg) saturate(1.2) brightness(0.92)${evoBoost}` };
  }
  // Fox types (có ảnh Dạng Tiến Hóa Cửu Vĩ Thiên Hồ Thần Hóa riêng!)
  if (lower.includes('cửu vĩ') || lower.includes('thiên hồ') || lower.includes('hỏa hồ')) {
    return isEvolved
      ? { src: '/assets/pet-hoa-ho-evo.jpg' }
      : { src: '/assets/pet-hoa-ho.jpg', filter: lower.includes('cửu vĩ') || lower.includes('thiên hồ') ? 'saturate(1.25) brightness(1.06)' : undefined };
  }
  if (lower.includes('tuyết hồ') || lower.includes('băng hồ')) {
    return { src: isEvolved ? '/assets/pet-hoa-ho-evo.jpg' : '/assets/pet-hoa-ho.jpg', filter: `hue-rotate(185deg) saturate(1.1) brightness(1.1)${evoBoost}` };
  }
  return { src: isEvolved ? '/assets/pet-hoa-ho-evo.jpg' : '/assets/pet-hoa-ho.jpg' };
}

export function getPetImage(name: string): string {
  return getPetArt(name).src;
}

export function getGuArt(name: string, evolutionStage?: number, allowCrossFallback: boolean = true): ArtAsset {
  const lower = name.toLowerCase();
  const isEvolved =
    (evolutionStage !== undefined && evolutionStage >= 1) ||
    lower.includes('cổ vương') ||
    lower.includes('tiên cổ') ||
    lower.includes('giác tỉnh') ||
    lower.includes('thần hóa');
  const evoBoost = isEvolved ? ' brightness(1.14) contrast(1.1) saturate(1.32)' : '';

  // Hỗ trợ Linh Thú từ Ngự Thú nghịch chuyển sang Luyện Cổ
  if (
    allowCrossFallback &&
    (lower.includes('tổ long') ||
      lower.includes('phượng hoàng') ||
      lower.includes('bạch trạch') ||
      lower.includes('chu tước') ||
      lower.includes('thanh long') ||
      lower.includes('thiên hồ') ||
      lower.includes('kỳ lân') ||
      lower.includes('đại bằng') ||
      lower.includes('ứng long') ||
      lower.includes('huyền quy') ||
      lower.includes('bạch hổ') ||
      lower.includes('sơn hùng') ||
      lower.includes('huyền hùng') ||
      lower.includes('linh lộc') ||
      lower.includes('hỏa hồ') ||
      lower.includes('tuyết hồ') ||
      lower.includes('thạch quy') ||
      lower.includes('tiểu báo') ||
      lower.includes('tiểu ưng') ||
      lower.includes('thương lang') ||
      lower.includes('linh miêu') ||
      lower.includes('loan'))
  ) {
    return getPetArt(name, evolutionStage, false);
  }

  // ==================== 3 CỔ TRÙNG UR CHÍ TÔN ====================
  if (lower.includes('túc mệnh')) {
    return {
      src: '/assets/gu-tuc-menh.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.38) contrast(1.12)' : undefined,
    };
  }
  if (lower.includes('hỗn độn') || lower.includes('đế hoàng')) {
    return {
      src: '/assets/gu-hon-don.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.38) contrast(1.12)' : undefined,
    };
  }
  if (lower.includes('luân hồi') || lower.includes('vĩnh hằng')) {
    return {
      src: '/assets/gu-luan-hoi.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.38) contrast(1.12)' : undefined,
    };
  }

  // 5 Cổ Trùng SSR/SR mới có artwork độc lập riêng
  if (lower.includes('toàn lực')) {
    return {
      src: '/assets/gu-toan-luc.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined,
    };
  }
  if (lower.includes('băng phách') || lower.includes('sương tuyết')) {
    return {
      src: '/assets/gu-bang-phach.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined,
    };
  }
  if (lower.includes('hư không') || lower.includes('mộng điệp') || lower.includes('mộng')) {
    return {
      src: '/assets/gu-mong-diep.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined,
    };
  }
  if (lower.includes('ám ảnh')) {
    return {
      src: '/assets/gu-am-anh.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined,
    };
  }
  if (lower.includes('thanh liên')) {
    return {
      src: '/assets/gu-thanh-lien.jpg',
      filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined,
    };
  }

  // Các Cổ Trùng R / SR / SSR còn lại (dùng hình dáng gần nhất + sắc tố nguyên tố trong lúc chờ tạo thêm artwork)
  if (lower.includes('hàn sương')) {
    return { src: '/assets/gu-mong-diep.jpg', filter: `hue-rotate(-70deg) saturate(0.75) brightness(1.22)${evoBoost}` };
  }
  if (lower.includes('hoa ngọc')) {
    return { src: '/assets/gu-thanh-lien.jpg', filter: `hue-rotate(155deg) saturate(1.25) brightness(1.1)${evoBoost}` };
  }
  if (lower.includes('băng châm')) {
    return { src: '/assets/gu-bang-phach.jpg', filter: `hue-rotate(25deg) saturate(1.3) contrast(1.12)${evoBoost}` };
  }
  if (lower.includes('hắc vụ')) {
    return { src: '/assets/gu-am-anh.jpg', filter: `hue-rotate(-45deg) saturate(1.25) brightness(0.9)${evoBoost}` };
  }
  if (lower.includes('lôi đình')) {
    return { src: '/assets/gu-nguyet-quang.jpg', filter: `hue-rotate(80deg) saturate(1.7) brightness(1.15) contrast(1.12)${evoBoost}` };
  }
  if (lower.includes('kim cang')) {
    return { src: '/assets/gu-thiet-bi.jpg', filter: `sepia(0.55) saturate(2.3) hue-rotate(-5deg) brightness(1.16)${evoBoost}` };
  }
  if (lower.includes('xích viêm')) {
    return { src: '/assets/gu-huyet-lien.jpg', filter: `hue-rotate(24deg) saturate(1.65) brightness(1.12)${evoBoost}` };
  }
  if (lower.includes('thanh phong') && lower.includes('dực')) {
    return { src: '/assets/gu-nguyet-quang.jpg', filter: `hue-rotate(-55deg) saturate(1.4) brightness(1.1)${evoBoost}` };
  }
  if (lower.includes('thạch bì')) {
    return { src: '/assets/gu-thiet-bi.jpg', filter: `hue-rotate(-25deg) saturate(0.85) brightness(0.95) contrast(1.15)${evoBoost}` };
  }
  if (lower.includes('mộc linh') && lower.includes('dưỡng')) {
    return { src: '/assets/gu-tuu-trung.jpg', filter: `hue-rotate(55deg) saturate(1.45) brightness(1.08)${evoBoost}` };
  }
  if (lower.includes('kim nhận')) {
    return { src: '/assets/gu-nguyet-quang.jpg', filter: `sepia(0.6) saturate(2.2) hue-rotate(5deg) brightness(1.16)${evoBoost}` };
  }

  if (lower.includes('xuân thu')) {
    return isEvolved
      ? { src: '/assets/gu-xuan-thu-evo.jpg' }
      : { src: '/assets/gu-xuan-thu.jpg' };
  }
  if (lower.includes('cường lực') || lower.includes('hắc trư') || lower.includes('bá vương')) {
    return { src: '/assets/gu-thiet-bi.jpg', filter: `hue-rotate(-35deg) saturate(1.4) brightness(1.08)${evoBoost}` };
  }
  if (lower.includes('tửu trùng') || lower.includes('túy tiên')) {
    return { src: '/assets/gu-tuu-trung.jpg', filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('bích độc') || lower.includes('vạn độc') || lower.includes('tiểu xà') || lower.includes('độc')) {
    return { src: '/assets/gu-doc-xa.jpg', filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('huyết') || lower.includes('hồng liên')) {
    return { src: '/assets/gu-huyet-lien.jpg', filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('nguyệt quang') || lower.includes('nguyệt mang') || lower.includes('nguyệt nhận')) {
    return { src: '/assets/gu-nguyet-quang.jpg', filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('thiết bì') || lower.includes('đồng cốt') || lower.includes('kim cương') || lower.includes('bạch cốt')) {
    return { src: '/assets/gu-thiet-bi.jpg', filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined };
  }
  if (lower.includes('điệp')) {
    return { src: '/assets/gu-mong-diep.jpg', filter: `hue-rotate(-40deg) saturate(1.15)${evoBoost}` };
  }
  if (lower.includes('ảnh')) {
    return { src: '/assets/gu-am-anh.jpg', filter: isEvolved ? 'brightness(1.16) saturate(1.35) contrast(1.1)' : undefined };
  }
  return { src: '/assets/gu-nguyet-quang.jpg', filter: isEvolved ? 'brightness(1.15) saturate(1.35)' : undefined };
}

export function getGuImage(name: string): string {
  return getGuArt(name).src;
}

export function getCompanionDialogue(faction: Faction, name: string): string {
  const petQuotes = [
    `Chủ nhân học chăm chỉ quá, linh khí quanh ${name} dồi dào hẳn lên! ✨`,
    `Đừng lướt điện thoại nhé chủ nhân, Tâm Ma đang rình rập đó! 🔥`,
    `Hoàn thành phiên Pomodoro này nhớ thưởng đan dược cho ${name} nha~ 💊`,
    `Cùng nhau đột phá cảnh giới, quét sạch Lôi Đài nào chủ nhân! ⚔️`,
    `Grrr~ Vuốt ve thích quá! Độ thân thiết tăng lên rồi! ❤️`,
  ];

  const guQuotes = [
    `${name} khẽ rung động trong Không Khiếu, khát khao thức ăn yêu thích... 🍃`,
    `Tập trung học bài tạo ra chân nguyên tinh thuần nhất để luyện Cổ! ✨`,
    `Chủ nhân đừng phân tâm, kẻo Cổ trùng đói bụng rơi vào ngủ đông! 🌙`,
    `Chỉ cần ăn đủ món ưa thích, ${name} sẽ tiến hóa thăng Chuyển! 🔥`,
  ];

  const pool = faction === 'NguThu' ? petQuotes : guQuotes;
  return pool[Math.floor(Math.random() * pool.length)];
}
