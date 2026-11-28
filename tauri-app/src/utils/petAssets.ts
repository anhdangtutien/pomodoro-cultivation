import { Faction } from '../types';

export interface ArtAsset {
  src: string;
  filter?: string;
}

export interface CharacterAvatarOption {
  id: string;
  name: string;
  title: string;
  factionHint: Faction;
  src: string;
  filter?: string;
}

export const CHARACTER_AVATARS: CharacterAvatarOption[] = [
  {
    id: 'thanh-y-tien-tu',
    name: 'Thanh Y Tiên Tử',
    title: 'Chính Đạo Thanh Liên',
    factionHint: 'NguThu',
    src: '/assets/char-nguthu.jpg',
  },
  {
    id: 'hac-y-co-su',
    name: 'Hắc Y Cổ Sư',
    title: 'Ma Đạo Huyền Bào',
    factionHint: 'CoSu',
    src: '/assets/char-cosu.jpg',
  },
  {
    id: 'kim-quang-kiem-tu',
    name: 'Kim Quang Tiên Sư',
    title: 'Thái Cổ Đạo Tôn',
    factionHint: 'NguThu',
    src: '/assets/char-nguthu.jpg',
    filter: 'hue-rotate(-38deg) saturate(1.25) brightness(1.05)',
  },
  {
    id: 'bang-phach-co-tien',
    name: 'Băng Phách Cổ Sư',
    title: 'Bắc Minh Băng Phách',
    factionHint: 'CoSu',
    src: '/assets/char-cosu.jpg',
    filter: 'hue-rotate(-65deg) saturate(1.2) brightness(1.12)',
  },
];

export function getCharacterAvatar(faction: Faction, avatarId?: string): CharacterAvatarOption {
  if (avatarId) {
    const found = CHARACTER_AVATARS.find((a) => a.id === avatarId);
    if (found) return found;
  }
  return faction === 'NguThu' ? CHARACTER_AVATARS[0] : CHARACTER_AVATARS[1];
}

export function getSanctuaryBg(faction: Faction): string {
  return faction === 'NguThu' ? '/assets/dong-phu-bg.jpg' : '/assets/co-quang-bg.jpg';
}

export function getPetArt(name: string): ArtAsset {
  const lower = name.toLowerCase();
  // Phoenix / Bird types
  if (lower.includes('chu tước')) return { src: '/assets/pet-chu-tuoc.jpg' };
  if (lower.includes('kim sí') || lower.includes('đại bằng')) {
    return { src: '/assets/pet-chu-tuoc.jpg', filter: 'hue-rotate(28deg) saturate(1.3) brightness(1.1)' };
  }
  if (lower.includes('băng loan') || lower.includes('thanh loan')) {
    return { src: '/assets/pet-chu-tuoc.jpg', filter: 'hue-rotate(175deg) saturate(1.15)' };
  }
  // Dragon / Qilin types
  if (lower.includes('thanh long')) return { src: '/assets/pet-thanh-long.jpg' };
  if (lower.includes('ứng long') || lower.includes('tử điện')) {
    return { src: '/assets/pet-thanh-long.jpg', filter: 'hue-rotate(75deg) saturate(1.3)' };
  }
  if (lower.includes('kỳ lân')) {
    return { src: '/assets/pet-thanh-long.jpg', filter: 'hue-rotate(-140deg) saturate(1.4) brightness(1.08)' };
  }
  if (lower.includes('huyết long') || lower.includes('xích giao')) {
    return { src: '/assets/pet-thanh-long.jpg', filter: 'hue-rotate(155deg) saturate(1.35)' };
  }
  // Turtle / Bear / Earth defense types
  if (lower.includes('huyền quy') || lower.includes('huyền vũ')) return { src: '/assets/pet-huyen-quy.jpg' };
  if (lower.includes('sơn hùng') || lower.includes('bá hạ') || lower.includes('thạch')) {
    return { src: '/assets/pet-huyen-quy.jpg', filter: 'hue-rotate(150deg) saturate(0.95) brightness(0.95)' };
  }
  if (lower.includes('mộc linh') || lower.includes('linh lộc')) {
    return { src: '/assets/pet-huyen-quy.jpg', filter: 'hue-rotate(-60deg) saturate(1.25) brightness(1.05)' };
  }
  // Tiger / Cat / Wolf types
  if (lower.includes('bạch hổ')) return { src: '/assets/pet-bach-ho.jpg' };
  if (lower.includes('linh miêu') || lower.includes('lôi báo') || lower.includes('báo')) {
    return { src: '/assets/pet-bach-ho.jpg', filter: 'hue-rotate(200deg) saturate(1.3)' };
  }
  if (lower.includes('u minh lang') || lower.includes('thương lang')) {
    return { src: '/assets/pet-bach-ho.jpg', filter: 'hue-rotate(245deg) saturate(1.2) brightness(0.92)' };
  }
  // Fox types
  if (lower.includes('cửu vĩ') || lower.includes('thiên hồ')) {
    return { src: '/assets/pet-hoa-ho.jpg', filter: 'saturate(1.25) brightness(1.06)' };
  }
  if (lower.includes('tuyết hồ') || lower.includes('băng hồ')) {
    return { src: '/assets/pet-hoa-ho.jpg', filter: 'hue-rotate(185deg) saturate(1.1) brightness(1.1)' };
  }
  return { src: '/assets/pet-hoa-ho.jpg' };
}

export function getPetImage(name: string): string {
  return getPetArt(name).src;
}

export function getGuArt(name: string): ArtAsset {
  const lower = name.toLowerCase();
  if (lower.includes('xuân thu')) return { src: '/assets/gu-xuan-thu.jpg' };
  if (lower.includes('toàn lực') || lower.includes('cường lực') || lower.includes('bá vương')) {
    return { src: '/assets/gu-xuan-thu.jpg', filter: 'hue-rotate(-55deg) saturate(1.45) brightness(1.08)' };
  }
  if (lower.includes('tửu trùng') || lower.includes('túy tiên')) {
    return { src: '/assets/gu-xuan-thu.jpg', filter: 'hue-rotate(-25deg) saturate(1.2) brightness(1.12)' };
  }
  if (lower.includes('bích độc') || lower.includes('vạn độc') || lower.includes('tiểu xà')) {
    return { src: '/assets/gu-xuan-thu.jpg', filter: 'hue-rotate(35deg) saturate(1.5)' };
  }
  if (lower.includes('huyết') || lower.includes('hồng liên')) {
    return { src: '/assets/gu-xuan-thu.jpg', filter: 'hue-rotate(-110deg) saturate(1.5)' };
  }
  if (lower.includes('nguyệt quang') || lower.includes('nguyệt mang') || lower.includes('nguyệt nhận')) {
    return { src: '/assets/gu-nguyet-quang.jpg' };
  }
  if (lower.includes('băng phách') || lower.includes('sương tuyết')) {
    return { src: '/assets/gu-nguyet-quang.jpg', filter: 'hue-rotate(-20deg) brightness(1.18)' };
  }
  if (lower.includes('thiết bì') || lower.includes('đồng cốt') || lower.includes('kim cương') || lower.includes('bạch cốt')) {
    return { src: '/assets/gu-nguyet-quang.jpg', filter: 'hue-rotate(155deg) saturate(0.85) brightness(1.05)' };
  }
  if (lower.includes('hoa ngọc') || lower.includes('điệp') || lower.includes('thanh liên')) {
    return { src: '/assets/gu-nguyet-quang.jpg', filter: 'hue-rotate(95deg) saturate(1.3)' };
  }
  if (lower.includes('ảnh') || lower.includes('hư không') || lower.includes('mộng')) {
    return { src: '/assets/gu-nguyet-quang.jpg', filter: 'hue-rotate(55deg) saturate(1.35)' };
  }
  return { src: '/assets/gu-nguyet-quang.jpg' };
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
