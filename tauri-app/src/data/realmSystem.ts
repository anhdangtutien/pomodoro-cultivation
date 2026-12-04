import { CoTrung, Faction, LinhThu, PlayerProfile, Rarity } from '../types';

export interface RealmInfo {
  majorTier: number;      // 1..10 (10 = Truyền Thuyết)
  subStage: number;       // 0..3 (Sơ, Trung, Hậu/Cao, Đỉnh)
  name: string;           // Display name
  essenceLabel: string;   // Chân Nguyên / Linh Lực flavor
  cpBonus: number;        // Identical CP bonus for both factions at same tier!
  maxSlots: number;       // Max active combat/sanctuary slots
  assistUnlocked: boolean; // Whether Assist slot (Trận Vị Phụ Trợ) is unlocked
  isLegendary: boolean;
  isMaxRealm: boolean;
}

const SUB_LABELS_TIEN = ['Sơ Kỳ', 'Trung Kỳ', 'Hậu Kỳ', 'Đỉnh Phong'];
const SUB_LABELS_CO = ['Sơ Giai', 'Trung Giai', 'Cao Giai', 'Đỉnh Phong'];

// 10 Đại Cảnh Giới Song Hành — Cân bằng tuyệt đối giữa Tu Tiên & Cổ Sư (1–9 Chuyển + 10 Chuyển Truyền Thuyết)
export const TIEN_REALMS = [
  { key: 'LuyenKhi', name: 'Luyện Khí', essence: 'Linh Khí Sơ Khởi' },
  { key: 'TrucCo', name: 'Trúc Cơ', essence: 'Đạo Cơ Linh Hải' },
  { key: 'KetDan', name: 'Kim Đan', essence: 'Hỗn Nguyên Kim Đan' },
  { key: 'NguyenAnh', name: 'Nguyên Anh', essence: 'Nguyên Anh Xuất Khiếu' },
  { key: 'HoaThan', name: 'Hóa Thần', essence: 'Thần Thức Hợp Đạo' },
  { key: 'LuyenHu', name: 'Luyện Hư', essence: 'Phá Hư Ngự Không' },
  { key: 'HopThe', name: 'Hợp Thể', essence: 'Thiên Nhân Hợp Nhất' },
  { key: 'DaiThua', name: 'Đại Thừa', essence: 'Đại Thừa Viên Mãn' },
  { key: 'DoKiep', name: 'Độ Kiếp', essence: 'Cửu Thiên Lôi Kiếp' },
  { key: 'TienDe', name: 'Tiên Đế (Truyền Thuyết)', essence: 'Vĩnh Hằng Tiên Lực' },
] as const;

export const CO_REALMS = [
  { key: 'NhatChuyen', name: 'Nhất Chuyển Cổ Sư', essence: 'Thanh Đồng Chân Nguyên' },
  { key: 'NhiChuyen', name: 'Nhị Chuyển Cổ Sư', essence: 'Xích Thiết Chân Nguyên' },
  { key: 'TamChuyen', name: 'Tam Chuyển Cổ Sư', essence: 'Bạch Ngân Chân Nguyên' },
  { key: 'TuChuyen', name: 'Tứ Chuyển Cổ Sư', essence: 'Hoàng Kim Chân Nguyên' },
  { key: 'NguChuyen', name: 'Ngũ Chuyển Cổ Sư', essence: 'Tử Tinh Chân Nguyên' },
  { key: 'LucChuyen', name: 'Lục Chuyển Cổ Tiên', essence: 'Thanh Đề Tiên Nguyên' },
  { key: 'ThatChuyen', name: 'Thất Chuyển Cổ Tiên', essence: 'Hồng Tảo Tiên Nguyên' },
  { key: 'BatChuyen', name: 'Bát Chuyển Cổ Tiên', essence: 'Bạch Lệ Tiên Nguyên' },
  { key: 'CuuChuyen', name: 'Cửu Chuyển Cổ Tôn', essence: 'Hoàng Hạnh Tiên Nguyên' },
  { key: 'ThapChuyen', name: 'Thập Chuyển Vĩnh Sinh (Truyền Thuyết)', essence: 'Vĩnh Sinh Tiên Nguyên' },
] as const;

// Chiến lực cộng thêm chuẩn hóa theo Bậc 1..10 (giống hệt nhau cho cả 2 phái!)
const MAJOR_CP_BASE = [0, 450, 1000, 1800, 3000, 4800, 7500, 11500, 17500, 30000];
const SUB_CP_STEP = [0, 100, 220, 360];

function parseSubStage(val: any): number {
  if (typeof val === 'number') {
    // Tương thích ngược với Luyện Khí Tầng 1..10
    if (val <= 3) return 0;
    if (val <= 6) return 1;
    if (val <= 9) return 2;
    return 3;
  }
  const s = String(val || '').toLowerCase();
  if (s.includes('dinh') || s.includes('thuong') || s.includes('cuc')) return 3;
  if (s.includes('hau') || s.includes('cao')) return 2;
  if (s.includes('trung')) return 1;
  return 0;
}

export function getRealmInfo(profile: PlayerProfile): RealmInfo {
  const isNguThu = profile.faction === 'NguThu';
  const raw = isNguThu ? profile.nguthu_realm : profile.cosu_realm;
  const table = isNguThu ? TIEN_REALMS : CO_REALMS;
  const subLabels = isNguThu ? SUB_LABELS_TIEN : SUB_LABELS_CO;

  let majorIdx = 0;
  let subStage = 0;

  if (raw && typeof raw === 'object') {
    for (let i = 0; i < table.length; i++) {
      const k = table[i].key;
      if (k in raw) {
        majorIdx = i;
        subStage = parseSubStage((raw as Record<string, any>)[k]);
        break;
      }
    }
  }

  const tier = table[majorIdx];
  const isLegendary = majorIdx === 9;
  const isMaxRealm = isLegendary;
  const cpBonus = isLegendary
    ? MAJOR_CP_BASE[9]
    : MAJOR_CP_BASE[majorIdx] + SUB_CP_STEP[subStage] * (majorIdx + 1);

  const name = isLegendary
    ? tier.name
    : `${tier.name} ${subLabels[subStage]}`;

  // Giới hạn vị trận theo cảnh giới (cân bằng tuyệt đối giữa 2 phái):
  // - Luyện Khí / Nhất Chuyển: 2 vị trận chính
  // - Trúc Cơ / Nhị Chuyển (majorIdx >= 1): mở vị trận 3
  // - Nguyên Anh / Tứ Chuyển (majorIdx >= 3): mở vị trận 4
  // - Hóa Thần / Ngũ Chuyển (majorIdx >= 4): mở vị trận Phụ Trợ
  const maxSlots = majorIdx >= 3 ? 4 : majorIdx >= 1 ? 3 : 2;
  const assistUnlocked = majorIdx >= 4;

  return {
    majorTier: majorIdx + 1,
    subStage,
    name,
    essenceLabel: tier.essence,
    cpBonus,
    maxSlots,
    assistUnlocked,
    isLegendary,
    isMaxRealm,
  };
}

export function getSlotUnlockRequirement(
  slot: number | 'assist',
  faction: Faction
): { requiredTier: number; label: string } {
  if (slot === 'assist') {
    return { requiredTier: 5, label: faction === 'NguThu' ? 'Hóa Thần Kỳ' : 'Ngũ Chuyển' };
  }
  if (slot === 3) {
    return { requiredTier: 4, label: faction === 'NguThu' ? 'Nguyên Anh Kỳ' : 'Tứ Chuyển' };
  }
  if (slot === 2) {
    return { requiredTier: 2, label: faction === 'NguThu' ? 'Trúc Cơ Kỳ' : 'Nhị Chuyển' };
  }
  return { requiredTier: 1, label: 'Mở sẵn' };
}

export function computeNextRealm(
  faction: Faction,
  currentRaw: any
): { nextRealm: Record<string, string>; label: string; isMajorBreakthrough: boolean; isLegendary: boolean } {
  const isNguThu = faction === 'NguThu';
  const table = isNguThu ? TIEN_REALMS : CO_REALMS;
  const subKeys = isNguThu
    ? ['SoKy', 'TrungKy', 'HauKy', 'DinhPhong']
    : ['SoGiai', 'TrungGiai', 'CaoGiai', 'DinhPhong'];
  const subLabels = isNguThu ? SUB_LABELS_TIEN : SUB_LABELS_CO;

  let majorIdx = 0;
  let subStage = 0;

  if (currentRaw && typeof currentRaw === 'object') {
    for (let i = 0; i < table.length; i++) {
      const k = table[i].key;
      if (k in currentRaw) {
        majorIdx = i;
        subStage = parseSubStage((currentRaw as Record<string, any>)[k]);
        break;
      }
    }
  }

  // Đã đạt Bậc 10 Truyền Thuyết
  if (majorIdx >= 9) {
    return {
      nextRealm: { [table[9].key]: 'VinhHang' },
      label: table[9].name,
      isMajorBreakthrough: false,
      isLegendary: true,
    };
  }

  // Tăng tiểu cảnh giới trong cùng Đại Cảnh Giới
  if (subStage < 3) {
    const nextSub = subStage + 1;
    return {
      nextRealm: { [table[majorIdx].key]: subKeys[nextSub] },
      label: `${table[majorIdx].name} ${subLabels[nextSub]}`,
      isMajorBreakthrough: false,
      isLegendary: false,
    };
  }

  // Đột phá Đại Cảnh Giới mới!
  const nextMajor = majorIdx + 1;
  if (nextMajor === 9) {
    return {
      nextRealm: { [table[9].key]: 'VinhHang' },
      label: table[9].name,
      isMajorBreakthrough: true,
      isLegendary: true,
    };
  }

  return {
    nextRealm: { [table[nextMajor].key]: subKeys[0] },
    label: `${table[nextMajor].name} ${subLabels[0]} (${table[nextMajor].essence})`,
    isMajorBreakthrough: true,
    isLegendary: false,
  };
}

// =========================================================================
// HỆ THỐNG VẬT PHẨM ĐỘT PHÁ ĐẠI CẢNH GIỚI (TU TIÊN & CỔ SƯ)
// =========================================================================
export interface BreakthroughArtifact {
  id: string;
  fromMajorTier: number; // 1 = B1->B2, ..., 9 = B9->B10 (Truyền Thuyết)
  name: string;
  icon: string;
  desc: string;
  craftCost: number; // Chi phí Luyện Đan / Đổi bằng Linh Thạch / Nguyên Thạch
  targetRealmName: string;
}

export const TIEN_BREAKTHROUGH_ARTIFACTS: BreakthroughArtifact[] = [
  { id: 'truc_co_dan', fromMajorTier: 1, name: 'Trúc Cơ Đan', icon: '💊', desc: 'Đan dược trúc thành đạo cơ, bắt buộc để từ Luyện Khí Đỉnh Phong lên Trúc Cơ Kỳ.', craftCost: 150, targetRealmName: 'Trúc Cơ Kỳ' },
  { id: 'kim_dan_dan', fromMajorTier: 2, name: 'Kết Kim Đan', icon: '🟡', desc: 'Linh đan ngưng tụ Hỗn Nguyên Kim Đan, bắt buộc để đột phá Kim Đan Kỳ.', craftCost: 300, targetRealmName: 'Kim Đan Kỳ' },
  { id: 'ngung_anh_qua', fromMajorTier: 3, name: 'Ngưng Anh Quả', icon: '🍑', desc: 'Linh quả ngàn năm phá đan thành anh, bắt buộc để bước vào Nguyên Anh Kỳ.', craftCost: 500, targetRealmName: 'Nguyên Anh Kỳ' },
  { id: 'hoa_than_lien', fromMajorTier: 4, name: 'Hóa Thần Liên', icon: '🪷', desc: 'Thiên địa linh liên bồi dưỡng thần thức, bắt buộc để đột phá Hóa Thần Kỳ.', craftCost: 800, targetRealmName: 'Hóa Thần Kỳ' },
  { id: 'pha_hu_chau', fromMajorTier: 5, name: 'Phá Hư Linh Châu', icon: '🔮', desc: 'Bảo châu xuyên phá hư không, bắt buộc để bước vào Luyện Hư Kỳ.', craftCost: 1200, targetRealmName: 'Luyện Hư Kỳ' },
  { id: 'hop_the_qua', fromMajorTier: 6, name: 'Hợp Thể Đạo Quả', icon: '✨', desc: 'Đạo quả thiên nhân hợp nhất, bắt buộc để đột phá Hợp Thể Kỳ.', craftCost: 1800, targetRealmName: 'Hợp Thể Kỳ' },
  { id: 'dai_thua_dan', fromMajorTier: 7, name: 'Đại Thừa Thánh Đan', icon: '🌟', desc: 'Thánh đan viên mãn đại đạo, bắt buộc để bước vào Đại Thừa Kỳ.', craftCost: 2600, targetRealmName: 'Đại Thừa Kỳ' },
  { id: 'ti_loi_chau', fromMajorTier: 8, name: 'Độ Kiếp Tị Lôi Châu', icon: '⚡', desc: 'Pháp bảo chống đỡ Cửu Thiên Lôi Kiếp, bắt buộc để đột phá Độ Kiếp Kỳ.', craftCost: 3800, targetRealmName: 'Độ Kiếp Kỳ' },
  { id: 'tien_de_an', fromMajorTier: 9, name: 'Vĩnh Hằng Tiên Đế Ấn', icon: '👑', desc: 'Thiên mệnh thần ấn trong truyền thuyết, chứng đạo Tiên Đế Vĩnh Hằng!', craftCost: 6000, targetRealmName: 'Tiên Đế (Truyền Thuyết)' },
];

export const CO_BREAKTHROUGH_ARTIFACTS: BreakthroughArtifact[] = [
  { id: 'xich_thiet_xa_loi', fromMajorTier: 1, name: 'Xích Thiết Xá Lợi Cổ', icon: '🔴', desc: 'Cổ trùng tẩy luyện không khiếu, bắt buộc để tấn thăng Nhị Chuyển Cổ Sư.', craftCost: 150, targetRealmName: 'Nhị Chuyển Cổ Sư' },
  { id: 'bach_ngan_xa_loi', fromMajorTier: 2, name: 'Bạch Ngân Xá Lợi Cổ', icon: '⚪', desc: 'Xá lợi bạc ròng tăng chân nguyên, bắt buộc để tấn thăng Tam Chuyển Cổ Sư.', craftCost: 300, targetRealmName: 'Tam Chuyển Cổ Sư' },
  { id: 'hoang_kim_xa_loi', fromMajorTier: 3, name: 'Hoàng Kim Xá Lợi Cổ', icon: '🟡', desc: 'Hoàng kim bảo cổ, bắt buộc để đột phá Tứ Chuyển Cổ Sư.', craftCost: 500, targetRealmName: 'Tứ Chuyển Cổ Sư' },
  { id: 'tu_tinh_xa_loi', fromMajorTier: 4, name: 'Tử Tinh Xá Lợi Cổ', icon: '🟣', desc: 'Tử tinh xá lợi đỉnh phong phàm nhân, bắt buộc để đột phá Ngũ Chuyển Cổ Sư.', craftCost: 800, targetRealmName: 'Ngũ Chuyển Cổ Sư' },
  { id: 'thang_tien_an', fromMajorTier: 5, name: 'Thăng Tiên Thiên Kiếp Ấn', icon: '🌩️', desc: 'Phá toái không khiếu độ thiên kiếp, bắt buộc để thành Lục Chuyển Cổ Tiên.', craftCost: 1200, targetRealmName: 'Lục Chuyển Cổ Tiên' },
  { id: 'hong_tao_tinh', fromMajorTier: 6, name: 'Hồng Tảo Tiên Nguyên Tinh', icon: '🔥', desc: 'Kết tinh tiên nguyên tầng 7, bắt buộc để tấn thăng Thất Chuyển Cổ Tiên.', craftCost: 1800, targetRealmName: 'Thất Chuyển Cổ Tiên' },
  { id: 'bach_le_tinh', fromMajorTier: 7, name: 'Bạch Lệ Tiên Nguyên Tinh', icon: '❄️', desc: 'Tiên nguyên bạch lệ cực hiếm, bắt buộc để tấn thăng Bát Chuyển Cổ Tiên.', craftCost: 2600, targetRealmName: 'Bát Chuyển Cổ Tiên' },
  { id: 'ton_gia_lenh', fromMajorTier: 8, name: 'Cửu Chuyển Tôn Giả Lệnh', icon: '⚜️', desc: 'Đạo ngân thiên địa công nhận, bắt buộc để chứng đạo Cửu Chuyển Cổ Tôn.', craftCost: 3800, targetRealmName: 'Cửu Chuyển Cổ Tôn' },
  { id: 'vinh_sinh_co_thai', fromMajorTier: 9, name: 'Vĩnh Sinh Cổ Thai (Truyền Thuyết)', icon: '👑', desc: 'Thánh vật truyền thuyết vượt trên Cửu Chuyển, chứng đạo Thập Chuyển Vĩnh Sinh!', craftCost: 6000, targetRealmName: 'Thập Chuyển Vĩnh Sinh' },
];

export function getFactionBreakthroughArtifacts(faction: Faction): BreakthroughArtifact[] {
  return faction === 'NguThu' ? TIEN_BREAKTHROUGH_ARTIFACTS : CO_BREAKTHROUGH_ARTIFACTS;
}

export interface BreakthroughUpgradeRecipe {
  from: BreakthroughArtifact;
  to: BreakthroughArtifact;
  sourceQty: number;
  stoneCost: number;
  catalystQty: number;
}

/** Công thức hợp luyện vật phẩm đột phá bậc thấp dư + Linh/Nguyên Thạch + vật phẩm tăng tư chất lên bậc kế tiếp */
export function getBreakthroughUpgradeRecipes(faction: Faction): BreakthroughUpgradeRecipe[] {
  const artifacts = getFactionBreakthroughArtifacts(faction);
  const recipes: BreakthroughUpgradeRecipe[] = [];
  for (let i = 0; i < artifacts.length - 1; i++) {
    const from = artifacts[i];
    const to = artifacts[i + 1];
    recipes.push({
      from,
      to,
      sourceQty: 2,
      stoneCost: Math.max(80, Math.round((to.craftCost - from.craftCost) * 0.45)),
      catalystQty: from.fromMajorTier <= 4 ? 1 : from.fromMajorTier <= 7 ? 2 : 3,
    });
  }
  return recipes;
}

export function getOwnedBreakthroughItemCount(profile: PlayerProfile, itemId: string): number {
  if (itemId === 'truc_co_dan') return profile.inventory.truc_co_dan || 0;
  if (itemId === 'kim_dan_dan') return profile.inventory.kim_dan_dan || 0;
  return profile.breakthrough_items?.[itemId] || 0;
}

export function modifyBreakthroughItem(
  profile: PlayerProfile,
  itemId: string,
  delta: number
): PlayerProfile {
  if (itemId === 'truc_co_dan') {
    return {
      ...profile,
      inventory: {
        ...profile.inventory,
        truc_co_dan: Math.max(0, (profile.inventory.truc_co_dan || 0) + delta),
      },
    };
  }
  if (itemId === 'kim_dan_dan') {
    return {
      ...profile,
      inventory: {
        ...profile.inventory,
        kim_dan_dan: Math.max(0, (profile.inventory.kim_dan_dan || 0) + delta),
      },
    };
  }
  const cur = profile.breakthrough_items || {};
  return {
    ...profile,
    breakthrough_items: {
      ...cur,
      [itemId]: Math.max(0, (cur[itemId] || 0) + delta),
    },
  };
}

export interface BreakthroughOddsInfo {
  minRequired: number;
  baseChancePct: number;
  bonusPerExtraPct: number;
  maxChancePct: number;
}

const MAJOR_ODDS_TABLE: Record<number, BreakthroughOddsInfo> = {
  1: { minRequired: 1, baseChancePct: 85, bonusPerExtraPct: 15, maxChancePct: 100 }, // Luyện Khí -> Trúc Cơ / Nhị Chuyển
  2: { minRequired: 2, baseChancePct: 68, bonusPerExtraPct: 16, maxChancePct: 100 }, // Trúc Cơ -> Kim Đan / Tam Chuyển
  3: { minRequired: 4, baseChancePct: 32, bonusPerExtraPct: 6, maxChancePct: 100 },  // Kim Đan -> Nguyên Anh / Tứ Chuyển
  4: { minRequired: 4, baseChancePct: 30, bonusPerExtraPct: 6, maxChancePct: 100 },  // Nguyên Anh -> Hóa Thần / Ngũ Chuyển
  5: { minRequired: 5, baseChancePct: 28, bonusPerExtraPct: 5, maxChancePct: 100 },  // Hóa Thần -> Luyện Hư / Lục Chuyển
  6: { minRequired: 6, baseChancePct: 25, bonusPerExtraPct: 4.5, maxChancePct: 100 },// Luyện Hư -> Hợp Thể / Thất Chuyển
  7: { minRequired: 7, baseChancePct: 22, bonusPerExtraPct: 4, maxChancePct: 100 },  // Hợp Thể -> Đại Thừa / Bát Chuyển
  8: { minRequired: 8, baseChancePct: 18, bonusPerExtraPct: 3.5, maxChancePct: 100 },// Đại Thừa -> Độ Kiếp / Cửu Chuyển
  9: { minRequired: 10, baseChancePct: 15, bonusPerExtraPct: 3, maxChancePct: 100 }, // Độ Kiếp -> Tiên Đế / Thập Chuyển
};

export function getMajorBreakthroughOdds(fromMajorTier: number): BreakthroughOddsInfo {
  return (
    MAJOR_ODDS_TABLE[fromMajorTier] || {
      minRequired: 1,
      baseChancePct: 80,
      bonusPerExtraPct: 20,
      maxChancePct: 100,
    }
  );
}

export function computeBreakthroughSuccessChance(fromMajorTier: number, itemsUsed: number): number {
  const odds = getMajorBreakthroughOdds(fromMajorTier);
  if (itemsUsed < odds.minRequired) return 0;
  const raw = odds.baseChancePct + (itemsUsed - odds.minRequired) * odds.bonusPerExtraPct;
  return Math.min(odds.maxChancePct, Math.round(raw * 10) / 10);
}

/**
 * Quy đổi chỉ số tiến cấp Linh Thú thành Cảnh Giới Tu Luyện 5 Tiểu Cảnh Giới:
 * Luyện Khí -> Trúc Cơ -> Kim Đan -> Nguyên Anh -> Hóa Thần -> Luyện Hư -> Hợp Thể -> Đại Thừa -> Độ Kiếp -> Tiên Thú
 * Mỗi đại cảnh giới gồm 5 tiểu cảnh giới: Sơ Kỳ • Trung Kỳ • Hậu Kỳ • Đỉnh Phong • Đại Viên Mãn
 */
export function formatPetRealm(level: number): string {
  const lv = Math.max(1, Math.floor(level || 1));
  const majorNames = [
    'Luyện Khí',
    'Trúc Cơ',
    'Kim Đan',
    'Nguyên Anh',
    'Hóa Thần',
    'Luyện Hư',
    'Hợp Thể',
    'Đại Thừa',
    'Độ Kiếp',
    'Tiên Thú',
  ];
  const subNames = ['Sơ Kỳ', 'Trung Kỳ', 'Hậu Kỳ', 'Đỉnh Phong', 'Đại Viên Mãn'];
  const idx = lv - 1;
  const majorIdx = Math.min(majorNames.length - 1, Math.floor(idx / 5));
  const subIdx = majorIdx === majorNames.length - 1 ? Math.min(4, idx - majorIdx * 5) : idx % 5;
  return `${majorNames[majorIdx]} • ${subNames[subIdx]}`;
}

/**
 * Trả về yêu cầu vật phẩm nếu người chơi đang ở Đỉnh Phong sắp đột phá Đại Cảnh Giới mới;
 * trả về null nếu chỉ đang lên tiểu cảnh giới (Sơ -> Trung -> Hậu/Cao -> Đỉnh) hoặc đã đạt Bậc 10.
 */
export function getBreakthroughRequirement(
  profile: PlayerProfile
): { artifact: BreakthroughArtifact; owned: number; odds: BreakthroughOddsInfo } | null {
  const info = getRealmInfo(profile);
  if (info.isMaxRealm || info.subStage < 3) return null;
  const list = getFactionBreakthroughArtifacts(profile.faction);
  const artifact = list.find((a) => a.fromMajorTier === info.majorTier);
  if (!artifact) return null;
  return {
    artifact,
    owned: getOwnedBreakthroughItemCount(profile, artifact.id),
    odds: getMajorBreakthroughOdds(info.majorTier),
  };
}

/** Trả về vật phẩm đột phá tiếp theo của người chơi (dùng để rớt từ Pomodoro 25p/50p+) */
export function getUpcomingBreakthroughArtifact(profile: PlayerProfile): BreakthroughArtifact | null {
  const info = getRealmInfo(profile);
  if (info.isMaxRealm) return null;
  const list = getFactionBreakthroughArtifacts(profile.faction);
  return list.find((a) => a.fromMajorTier === info.majorTier) || null;
}

// =========================================================================
// HỆ THỐNG THỂ LỰC (STAMINA POOL): TĂNG THEO CẢNH GIỚI • HỒI CHẬM 20P/+1
// =========================================================================
export const STAMINA_REGEN_MS = 20 * 60 * 1000; // 20 phút tự hồi +1 Thể Lực (rất chậm so với Pomodoro!)

export function getMaxStamina(profile: PlayerProfile): number {
  const info = getRealmInfo(profile);
  return 60 + (info.majorTier - 1) * 15; // Bậc 1: 60 -> Bậc 10: 195
}

export function getStageStaminaCost(stageNumber: number): number {
  return Math.min(30, 10 + Math.floor(Math.max(0, stageNumber - 1) / 2) * 4);
}

export function computeCurrentStamina(
  profile: PlayerProfile,
  nowMs: number = Date.now()
): { current: number; max: number; minsToNext: number; regenerated: number } {
  const max = getMaxStamina(profile);
  const stored = typeof profile.stamina === 'number' ? profile.stamina : max;
  const lastUpdated = profile.stamina_updated_at || nowMs;

  if (stored >= max) {
    return { current: stored, max, minsToNext: 0, regenerated: 0 };
  }

  const elapsed = Math.max(0, nowMs - lastUpdated);
  const gained = Math.floor(elapsed / STAMINA_REGEN_MS);
  const current = Math.min(max, stored + gained);
  const remainder = elapsed % STAMINA_REGEN_MS;
  const minsToNext = current >= max ? 0 : Math.max(1, Math.ceil((STAMINA_REGEN_MS - remainder) / 60000));
  return { current, max, minsToNext, regenerated: current - stored };
}

// =========================================================================
// HỆ THỐNG GIỚI HẠN AI TỰ ĐỘNG ĐÁNH (CHỐNG BRAIN ROT): 5 LẦN/NGÀY • +2/25P HỌC
// =========================================================================
export const DAILY_BASE_AUTO_BATTLE_CHARGES = 5;
export const POMODORO_25M_AUTO_BATTLE_BONUS = 2;

export function getTodayAutoBattleCharges(
  profile: PlayerProfile,
  todayKey: string = new Date().toISOString().slice(0, 10)
): number {
  if (profile.auto_battle_date !== todayKey || typeof profile.auto_battle_charges !== 'number') {
    return DAILY_BASE_AUTO_BATTLE_CHARGES;
  }
  return Math.max(0, profile.auto_battle_charges);
}

export function consumeAutoBattleCharge(
  profile: PlayerProfile,
  todayKey: string = new Date().toISOString().slice(0, 10)
): PlayerProfile | null {
  const cur = getTodayAutoBattleCharges(profile, todayKey);
  if (cur <= 0) return null;
  return {
    ...profile,
    auto_battle_date: todayKey,
    auto_battle_charges: cur - 1,
  };
}

export function addAutoBattleCharges(
  profile: PlayerProfile,
  amount: number,
  todayKey: string = new Date().toISOString().slice(0, 10)
): PlayerProfile {
  const cur = getTodayAutoBattleCharges(profile, todayKey);
  return {
    ...profile,
    auto_battle_date: todayKey,
    auto_battle_charges: cur + Math.max(0, amount),
  };
}

// =========================================================================
// THIÊN CƠ KỲ ĐẠO (CỜ TƯỚNG CHỐNG BRAIN ROT • KỲ DUYÊN LỆNH)
// =========================================================================
export const DAILY_BASE_CHESS_CHARGES = 3;
export const POMODORO_25M_CHESS_BONUS = 2;

export function getTodayChessCharges(
  profile: PlayerProfile,
  todayKey: string = new Date().toISOString().slice(0, 10)
): number {
  if (profile.chess_date !== todayKey || typeof profile.chess_charges !== 'number') {
    return DAILY_BASE_CHESS_CHARGES;
  }
  return Math.max(0, profile.chess_charges);
}

export function consumeChessCharge(
  profile: PlayerProfile,
  todayKey: string = new Date().toISOString().slice(0, 10)
): PlayerProfile | null {
  const cur = getTodayChessCharges(profile, todayKey);
  if (cur <= 0) return null;
  return {
    ...profile,
    chess_date: todayKey,
    chess_charges: cur - 1,
  };
}

export function addChessCharges(
  profile: PlayerProfile,
  amount: number,
  todayKey: string = new Date().toISOString().slice(0, 10)
): PlayerProfile {
  const cur = getTodayChessCharges(profile, todayKey);
  return {
    ...profile,
    chess_date: todayKey,
    chess_charges: cur + Math.max(0, amount),
  };
}

// Vật phẩm đặc biệt bỏ qua thời gian chờ 5 phút Lôi Đài
export const ARENA_SKIP_ITEM_ID = 'khieu_chien_lenh';
export const ARENA_SKIP_ITEM_COST = 80;

// =========================================================================
// NGHỊCH CHUYỂN THỜI KHÔNG (QUAY LẠI TỪ ĐẦU • MANG THEO 1 CỔ/LINH THÚ ĐẶC BIỆT)
// =========================================================================
export const TIME_REVERSAL_ITEM_ID = 'quang_am_nghich_chuyen_lenh';
export const TIME_REVERSAL_CRAFT_COST = 1500;

export function canUnlockTimeReversal(profile: PlayerProfile): {
  unlocked: boolean;
  isStoryDone: boolean;
  isHighRealm: boolean;
  majorTier: number;
} {
  const majorTier = getRealmInfo(profile).majorTier;
  const isHighRealm = majorTier >= 6; // Bậc 6->10 (Lục Chuyển -> Thập Chuyển / Luyện Hư -> Tiên Đế)
  const isStoryDone =
    (profile.story?.chapters_completed || 0) >= 10 || Boolean(profile.story?.unlocked_ending);
  return {
    unlocked: isStoryDone || isHighRealm,
    isStoryDone,
    isHighRealm,
    majorTier,
  };
}

function getReversalStatScale(rarity?: Rarity): number {
  if (rarity === 'LR') return 2.25;
  if (rarity === 'UR') return 1.85;
  if (rarity === 'SSR') return 1.45;
  if (rarity === 'SR') return 1.15;
  return 1.0;
}

export function executeTimeReversal(
  profile: PlayerProfile,
  carried: { kind: 'pet'; unit: LinhThu } | { kind: 'gu'; unit: CoTrung },
  targetFaction: Faction,
  freshStory: PlayerProfile['story']
): PlayerProfile {
  const rarity: Rarity = (carried.unit.rarity || 'SSR') as Rarity;
  const scale = getReversalStatScale(rarity) * 1.2; // +20% Di Sản Nghịch Chuyển Thời Không
  const originFaction: Faction = carried.kind === 'pet' ? 'NguThu' : 'CoSu';
  const rawName = carried.unit.name;
  const isXuanThu = rawName.toLowerCase().includes('xuân thu');
  const isCrossFaction = originFaction !== targetFaction;

  let carriedDisplayName = rawName;
  let nextPets: LinhThu[] = [];
  let nextGus: CoTrung[] = [];

  if (targetFaction === 'NguThu') {
    const isSpecialXuanThuPet = carried.kind === 'gu' && isXuanThu;
    const baseHp = carried.kind === 'pet' ? carried.unit.max_hp : Math.max(120, carried.unit.hp_bonus * 2);
    const baseAtk = carried.kind === 'pet' ? carried.unit.atk : Math.max(22, carried.unit.atk_bonus);
    const baseDef = carried.kind === 'pet' ? carried.unit.def : Math.max(12, carried.unit.def_bonus);
    const baseSpd = carried.kind === 'pet' ? carried.unit.spd : Math.max(16, carried.unit.spd_bonus);

    const newHp = Math.max(Math.round(145 * scale), Math.min(Math.round(baseHp), Math.round(195 * scale)));
    const newAtk = Math.max(Math.round(28 * scale), Math.min(Math.round(baseAtk), Math.round(38 * scale)));
    const newDef = Math.max(Math.round(14 * scale), Math.min(Math.round(baseDef), Math.round(22 * scale)));
    const newSpd = Math.max(Math.round(18 * scale), baseSpd);

    const petName = isSpecialXuanThuPet ? 'Xuân Thu Thiền • Thời Quang Thú' : rawName;
    carriedDisplayName = petName;

    const rebornPet: LinhThu = {
      id: `reborn-pet-${Date.now()}`,
      name: petName,
      species: isSpecialXuanThuPet
        ? 'Xuân Thu Thiền (Linh Thú Đặc Biệt)'
        : carried.kind === 'pet'
        ? carried.unit.species || rawName
        : `${rawName} (Cổ Hóa Linh Thú)`,
      element: isSpecialXuanThuPet
        ? 'Moc'
        : carried.kind === 'pet'
        ? carried.unit.element
        : 'Moc',
      tier: 'AuThu',
      rarity,
      level: 1,
      exp: 0,
      max_exp: 100,
      hp: newHp,
      max_hp: newHp,
      atk: newAtk,
      def: newDef,
      spd: newSpd,
      skill_name: isSpecialXuanThuPet ? 'Thời Quang Nghịch Chuyển' : carried.unit.skill_name,
      skill_description: isSpecialXuanThuPet
        ? 'Kỹ năng Di Sản Nghịch Chuyển: Thao túng dòng chảy Quang Âm, buff Toàn Đội & Thanh Tẩy nghịch chuyển cục diện.'
        : carried.unit.skill_description,
      lore: carried.unit.lore,
      evolution_stage: carried.unit.evolution_stage || 0,
      quality_plus: carried.unit.quality_plus || 0,
      is_special_reincarnated: isSpecialXuanThuPet || isCrossFaction,
      special_class_label: isSpecialXuanThuPet
        ? 'Thời Quang Linh Thú (Đặc Biệt)'
        : isCrossFaction
        ? 'Cổ Hóa Linh Thú'
        : 'Nghịch Chuyển Kiếp Trước',
      reincarnated_origin: originFaction,
    };
    nextPets = [rebornPet];
  } else {
    const baseHpBonus =
      carried.kind === 'gu' ? carried.unit.hp_bonus : Math.max(70, Math.round(carried.unit.max_hp * 0.5));
    const baseAtkBonus = carried.kind === 'gu' ? carried.unit.atk_bonus : Math.max(20, carried.unit.atk);
    const baseDefBonus = carried.kind === 'gu' ? carried.unit.def_bonus : Math.max(10, carried.unit.def);
    const baseSpdBonus = carried.kind === 'gu' ? carried.unit.spd_bonus : Math.max(14, carried.unit.spd);

    const newHpBonus = Math.max(Math.round(80 * scale), Math.min(Math.round(baseHpBonus), Math.round(125 * scale)));
    const newAtkBonus = Math.max(Math.round(24 * scale), Math.min(Math.round(baseAtkBonus), Math.round(36 * scale)));
    const newDefBonus = Math.max(Math.round(12 * scale), Math.min(Math.round(baseDefBonus), Math.round(20 * scale)));
    const newSpdBonus = Math.max(Math.round(14 * scale), baseSpdBonus);

    const rebornGu: CoTrung = {
      id: `reborn-gu-${Date.now()}`,
      name: rawName,
      chuyen: 1,
      sub_stage: 0,
      role: carried.kind === 'gu' ? carried.unit.role : 'TanCong',
      rarity,
      quality_plus: carried.unit.quality_plus || 0,
      hp_bonus: newHpBonus,
      atk_bonus: newAtkBonus,
      def_bonus: newDefBonus,
      spd_bonus: newSpdBonus,
      skill_name: carried.unit.skill_name,
      skill_description: carried.unit.skill_description,
      lore: carried.unit.lore,
      favorite_food: carried.kind === 'gu' ? carried.unit.favorite_food : 'NguyetLanDiep',
      current_food_eaten: 0,
      food_needed_for_evolution: 100,
      exp: 0,
      max_exp: 100,
      is_dormant: false,
      evolution_stage: carried.unit.evolution_stage || 0,
      level_schema_version: 3,
      is_special_reincarnated: isCrossFaction,
      special_class_label: isCrossFaction ? 'Thú Hóa Tiên Cổ' : 'Nghịch Chuyển Kiếp Trước',
      reincarnated_origin: originFaction,
    };
    nextGus = [rebornGu];
  }

  return {
    ...profile,
    faction: targetFaction,
    nguthu_realm: { LuyenKhi: 'SoKy' },
    cosu_realm: { NhatChuyen: 'SoGiai' },
    tu_vi_exp: 0,
    tu_vi_max: 100,
    aptitude_tier: 'HaPham',
    aptitude_progress: 0,
    active_pets: nextPets,
    active_gus: nextGus,
    assist_pet: null,
    assist_gu: null,
    pet_storage: [],
    gu_storage: [],
    squad_presets: {},
    active_squad_preset: 1,
    inventory: {
      linh_thach: 100,
      nguyen_thach: 100,
      food_nguyet_lan: 2,
      food_thanh_truc: 2,
      food_hac_tru: 2,
      food_bach_hoa: 0,
      food_hoang_kim: 0,
      food_lac_phach: 0,
      food_thien_nien_doc: 0,
      truc_co_dan: 0,
      kim_dan_dan: 0,
    },
    pet_food_bag: {
      linh_thu_dan: 3,
      chu_qua: 1,
      huyet_nhuc: 0,
    },
    gu_food_tier_bag: {},
    breakthrough_items: {},
    free_gacha_tickets: 1,
    world_boss_damage: 0,
    world_boss_claimed_milestones: [],
    story: freshStory,
    stamina: 60,
    stamina_updated_at: Date.now(),
    reincarnation_count: (profile.reincarnation_count || 0) + 1,
    last_reincarnation_companion: carriedDisplayName,
  };
}
