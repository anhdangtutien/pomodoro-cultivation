import { Faction, PlayerProfile } from '../types';

export interface RealmInfo {
  majorTier: number;      // 1..10 (10 = Truyền Thuyết)
  subStage: number;       // 0..3 (Sơ, Trung, Hậu/Cao, Đỉnh)
  name: string;           // Display name
  essenceLabel: string;   // Chân Nguyên / Linh Lực flavor
  cpBonus: number;        // Identical CP bonus for both factions at same tier!
  maxSlots: number;       // Max active combat/sanctuary slots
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

  // Số slot xuất chiến cân bằng cho cả 2 phái: tối đa 3 slot trong đội hình chiến đấu
  const maxSlots = majorIdx === 0 ? 1 : majorIdx === 1 ? 2 : 3;

  return {
    majorTier: majorIdx + 1,
    subStage,
    name,
    essenceLabel: tier.essence,
    cpBonus,
    maxSlots,
    isLegendary,
    isMaxRealm,
  };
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

/**
 * Trả về yêu cầu vật phẩm nếu người chơi đang ở Đỉnh Phong sắp đột phá Đại Cảnh Giới mới;
 * trả về null nếu chỉ đang lên tiểu cảnh giới (Sơ -> Trung -> Hậu/Cao -> Đỉnh) hoặc đã đạt Bậc 10.
 */
export function getBreakthroughRequirement(
  profile: PlayerProfile
): { artifact: BreakthroughArtifact; owned: number } | null {
  const info = getRealmInfo(profile);
  if (info.isMaxRealm || info.subStage < 3) return null;
  const list = getFactionBreakthroughArtifacts(profile.faction);
  const artifact = list.find((a) => a.fromMajorTier === info.majorTier);
  if (!artifact) return null;
  return {
    artifact,
    owned: getOwnedBreakthroughItemCount(profile, artifact.id),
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
