import { AptitudeTier, Faction, PlayerProfile, StoryPath, StoryState } from '../types';
import { getUpcomingBreakthroughArtifact } from './realmSystem';

export interface AptitudeMeta {
  tier: AptitudeTier;
  rankLetter: 'F' | 'D' | 'C' | 'B' | 'A' | 'S';
  upgradeCostToNext: number; // F->D: 1, D->C: 10, C->B: 100, B->A: 1000, A->S: 1000, S: 0 (Max)
  nguthuName: string;
  cosuName: string;
  multiplier: number;
  colorClass: string;
  badgeClass: string;
  description: string;
}

export const APTITUDE_TABLE: Record<AptitudeTier, AptitudeMeta> = {
  PhePham: {
    tier: 'PhePham',
    rankLetter: 'F',
    upgradeCostToNext: 1,
    nguthuName: '[F] Phế Linh Căn (Ngũ Hành Tạp Căn)',
    cosuName: '[F] Đinh Đẳng Tư Chất (38% Nguyên Hải)',
    multiplier: 0.55,
    colorClass: 'text-slate-400',
    badgeClass: 'bg-slate-800 text-slate-300 border-slate-600',
    description:
      'Linh khí tiêu tán cực nhanh (0.55x Tu Vi). Cần Tẩy Tủy tại mục Nhân Vật để nghịch thiên cải mệnh!',
  },
  HaPham: {
    tier: 'HaPham',
    rankLetter: 'D',
    upgradeCostToNext: 10,
    nguthuName: '[D] Hạ Phẩm Tứ Linh Căn',
    cosuName: '[D] Bính Đẳng Tư Chất (56% Nguyên Hải)',
    multiplier: 0.85,
    colorClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-700',
    description:
      'Tư chất bình phàm (0.85x Tu Vi). Cần 10 điểm Tẩy Tủy để bước lên Bậc C.',
  },
  TrungPham: {
    tier: 'TrungPham',
    rankLetter: 'C',
    upgradeCostToNext: 100,
    nguthuName: '[C] Trung Phẩm Song Linh Căn',
    cosuName: '[C] Ất Đẳng Tư Chất (76% Nguyên Hải)',
    multiplier: 1.15,
    colorClass: 'text-cyan-300',
    badgeClass: 'bg-cyan-950 text-cyan-300 border-cyan-700',
    description: 'Tư chất khá tốt (1.15x Tu Vi), đủ tư cách trở thành đệ tử nội môn tinh anh.',
  },
  ThuongPham: {
    tier: 'ThuongPham',
    rankLetter: 'B',
    upgradeCostToNext: 1000,
    nguthuName: '[B] Địa Linh Căn Thượng Phẩm',
    cosuName: '[B] Giáp Đẳng Tư Chất (92% Nguyên Hải)',
    multiplier: 1.5,
    colorClass: 'text-purple-300',
    badgeClass: 'bg-purple-950 text-purple-300 border-purple-700',
    description: 'Thiên tài trăm năm có một (1.50x Tu Vi), linh khí tự động hội tụ mỗi khi bế quan!',
  },
  CucPham: {
    tier: 'CucPham',
    rankLetter: 'A',
    upgradeCostToNext: 1000,
    nguthuName: '[A] Thiên Linh Căn Cực Phẩm',
    cosuName: '[A] Thập Tuyệt Thể (99% Nguyên Hải)',
    multiplier: 2.0,
    colorClass: 'text-amber-300',
    badgeClass: 'bg-amber-950 text-amber-300 border-amber-500',
    description: 'Tư chất nghịch thiên (2.0x Tu Vi)! Chỉ còn 1 bước cuối cùng để chứng đạo Tư Chất Bậc S!',
  },
  ThienDao: {
    tier: 'ThienDao',
    rankLetter: 'S',
    upgradeCostToNext: 0,
    nguthuName: '[S] Hỗn Độn Thiên Đạo Đạo Thể',
    cosuName: '[S] Vĩnh Sinh Chí Tôn Nguyên Hải (100%)',
    multiplier: 2.8,
    colorClass: 'text-red-300',
    badgeClass: 'badge-ur-crimson',
    description: 'Tư chất tối thượng Bậc S (2.80x Tu Vi)! Vạn cổ vô song, thiên địa cộng minh mỗi nhịp thở!',
  },
};

const TIER_ORDER: AptitudeTier[] = ['PhePham', 'HaPham', 'TrungPham', 'ThuongPham', 'CucPham', 'ThienDao'];

export function getAptitudeUpgradeRequirement(tier?: AptitudeTier): number {
  return getAptitudeMeta(tier).upgradeCostToNext;
}

export function getAptitudeMeta(tier?: AptitudeTier): AptitudeMeta {
  return APTITUDE_TABLE[tier || 'HaPham'];
}

export function getAptitudeDisplayName(faction: Faction, tier?: AptitudeTier): string {
  const meta = getAptitudeMeta(tier);
  return faction === 'NguThu' ? meta.nguthuName : meta.cosuName;
}

export function getNextAptitudeTier(tier?: AptitudeTier): AptitudeTier | null {
  const cur = tier || 'HaPham';
  const idx = TIER_ORDER.indexOf(cur);
  if (idx < 0 || idx >= TIER_ORDER.length - 1) return null;
  return TIER_ORDER[idx + 1];
}

/**
 * Random phẩm chất Linh Căn / Tư Chất lúc mới tạo nhân vật
 * 25% Phế Phẩm | 30% Hạ Phẩm | 25% Trung Phẩm | 14% Thượng Phẩm | 6% Cực Phẩm
 */
export function rollInitialAptitude(): AptitudeTier {
  const r = Math.random();
  if (r < 0.25) return 'PhePham';
  if (r < 0.55) return 'HaPham';
  if (r < 0.80) return 'TrungPham';
  if (r < 0.94) return 'ThuongPham';
  return 'CucPham';
}

export interface MaTinhPenaltyInfo {
  level: 0 | 1 | 2;
  badge: string;
  desc: string;
  atkMult: number;
  defMult: number;
  turnDrainPct: number;
  tuViPenaltyPct: number;
}

export function getMaTinhPenalty(maTinh: number): MaTinhPenaltyInfo {
  if (maTinh >= 60) {
    return {
      level: 2,
      badge: '💀 Nhập Ma Cấp 2 (Thiên Đạo Truy Sát)',
      desc: 'Chiến đấu: -25% DEF & mất 7% HP mỗi lượt (+18% ATK Cuồng Ma). Bế Quan: -20% Tu Vi thu được & phạt rời ghế x2!',
      atkMult: 1.18,
      defMult: 0.75,
      turnDrainPct: 0.07,
      tuViPenaltyPct: 0.2,
    };
  }
  if (maTinh >= 30) {
    return {
      level: 1,
      badge: '⚠️ Ma Khí Xâm Thực (Cấp 1)',
      desc: 'Chiến đấu: -15% DEF & mất 4% HP mỗi lượt (+10% ATK Ma Đạo). Bế Quan: -10% Tu Vi thu được.',
      atkMult: 1.1,
      defMult: 0.85,
      turnDrainPct: 0.04,
      tuViPenaltyPct: 0.1,
    };
  }
  return {
    level: 0,
    badge: '✨ Đạo Tâm Thanh Tịnh',
    desc: 'Không chịu hình phạt Ma Tính.',
    atkMult: 1.0,
    defMult: 1.0,
    turnDrainPct: 0,
    tuViPenaltyPct: 0,
  };
}

export const STAGES_PER_CHAPTER = 10;
export const TOTAL_STORY_ARCS = 3;
export const TOTAL_STORY_STAGES = STAGES_PER_CHAPTER * TOTAL_STORY_ARCS; // 30 Ải (10 Ải / Chương)
export const TOTAL_STORY_CHAPTERS = TOTAL_STORY_STAGES;

export interface StoryChapterArc {
  chapterNum: number;
  title: string;
  subtitle: string;
  startStage: number;
  endStage: number;
  realmHint: string;
}

export const STORY_CHAPTER_ARCS: StoryChapterArc[] = [
  {
    chapterNum: 1,
    title: 'Thanh Vân Khởi Nguyên',
    subtitle: 'Phàm Giới Tranh Phong • Ngoại Môn đến Nghĩa Thiên Sơn (Ải 1–10)',
    startStage: 1,
    endStage: 10,
    realmHint: 'Luyện Khí → Kim Đan • Nhất → Tứ Chuyển',
  },
  {
    chapterNum: 2,
    title: 'Ngũ Vực Phong Vân',
    subtitle: 'Cổ Tiên Đạo Chiến • Trung Châu & Bắc Nguyên (Ải 1–10)',
    startStage: 11,
    endStage: 20,
    realmHint: 'Nguyên Anh → Hợp Thể • Ngũ → Thất Chuyển',
  },
  {
    chapterNum: 3,
    title: 'Cửu Thiên Luân Hồi',
    subtitle: 'Chí Tôn Chung Cực • Thiên Đình & Vạn Kiếp Ma Uyên (Ải 1–10)',
    startStage: 21,
    endStage: 30,
    realmHint: 'Đại Thừa → Tiên Đế • Bát → Thập Chuyển',
  },
];

export function getStageChapterCoord(globalStage: number): {
  globalStage: number;
  chapterNum: number;
  stageInChapter: number;
  arc: StoryChapterArc;
  isChapterStart: boolean;
  isChapterBoss: boolean;
} {
  const clamped = Math.max(1, Math.min(TOTAL_STORY_STAGES, Math.floor(globalStage || 1)));
  const chapterIdx = Math.min(TOTAL_STORY_ARCS - 1, Math.floor((clamped - 1) / STAGES_PER_CHAPTER));
  const stageInChapter = ((clamped - 1) % STAGES_PER_CHAPTER) + 1;
  const arc = STORY_CHAPTER_ARCS[chapterIdx];
  return {
    globalStage: clamped,
    chapterNum: chapterIdx + 1,
    stageInChapter,
    arc,
    isChapterStart: stageInChapter === 1,
    isChapterBoss: stageInChapter === STAGES_PER_CHAPTER,
  };
}

export interface StoryPathMeta {
  id: StoryPath;
  name: string;
  shortName: string;
  icon: string;
  tagline: string;
  badgeClass: string;
  borderClass: string;
  textClass: string;
  finalBossName: string;
  endingTitle: string;
}

export const STORY_PATH_META: Record<StoryPath, StoryPathMeta> = {
  chinh: {
    id: 'chinh',
    name: 'Chính Đạo — Thiên Môn Chính Tông',
    shortName: 'Chính Đạo',
    icon: '🌿',
    tagline: 'Hộ quốc an dân, trảm yêu trừ ma, bạch nhật phi thăng.',
    badgeClass: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60',
    borderClass: 'border-emerald-400/70 bg-emerald-950/35',
    textClass: 'text-emerald-300',
    finalBossName: 'Huyết Hải Ma Tổ • Vạn Kiếp Ma Hoàng',
    endingTitle: 'VÔ THƯỢNG ĐẠO TÔN • BẠCH NHẬT PHI THĂNG',
  },
  ky: {
    id: 'ky',
    name: 'Kỳ Đạo — Vô Cực Kỳ Môn',
    shortName: 'Kỳ Đạo',
    icon: '☯️',
    tagline: 'Bố cục âm dương, ngư ông đắc lợi, siêu thoát túc mệnh.',
    badgeClass: 'bg-cyan-950/90 text-cyan-300 border-cyan-500/60',
    borderClass: 'border-cyan-400/70 bg-cyan-950/35',
    textClass: 'text-cyan-300',
    finalBossName: 'Thiên Đạo Chấp Pháp Giả • Túc Mệnh Cổ Thần',
    endingTitle: 'HỖN ĐỘN KỲ TÔN • SIÊU THOÁT TÚC MỆNH',
  },
  ma: {
    id: 'ma',
    name: 'Ma Đạo — Huyết Ma Nghịch Thiên',
    shortName: 'Ma Đạo',
    icon: '🩸',
    tagline: 'Nghịch thiên cải mệnh, độc tôn vạn cổ, luyện hóa thiên đình.',
    badgeClass: 'bg-rose-950/90 text-rose-300 border-rose-500/60',
    borderClass: 'border-rose-400/70 bg-rose-950/35',
    textClass: 'text-rose-300',
    finalBossName: 'Cửu Thiên Tiên Đế • Thiên Đình Chí Tôn',
    endingTitle: 'VĨNH SINH MA TÔN • LUYỆN THIÊN ĐẠI ĐẠO',
  },
};

const STAGE_CP_CURVE = [980, 1320, 1760, 2300, 2950, 3720, 4600, 5600, 6650, 7750];

export function getStageRequiredCp(stageNum: number): number {
  const clamped = Math.max(1, stageNum);
  if (clamped <= STAGE_CP_CURVE.length) return STAGE_CP_CURVE[clamped - 1];
  return 9200 + (clamped - 10) * 1300;
}

export function getResolvedStoryPath(story?: StoryState): StoryPath | null {
  if (!story) return null;
  if (story.path_history && Object.keys(story.path_history).length > 0) {
    const counts: Record<StoryPath, number> = { chinh: 0, ky: 0, ma: 0 };
    const entries = Object.entries(story.path_history)
      .map(([k, v]) => ({ stage: Number(k), path: v }))
      .sort((a, b) => a.stage - b.stage);
    for (const e of entries) {
      counts[e.path] = (counts[e.path] || 0) + 1;
    }
    const lastPath = entries[entries.length - 1]?.path || 'chinh';
    let best: StoryPath = lastPath;
    let bestCount = counts[lastPath];
    for (const p of ['chinh', 'ky', 'ma'] as StoryPath[]) {
      if (counts[p] > bestCount) {
        best = p;
        bestCount = counts[p];
      }
    }
    return best;
  }
  if (story.locked_path) return story.locked_path;
  if ((story.chapters_completed || 0) >= 1) {
    const first = story.chronicle?.[story.chronicle.length - 1];
    if (first?.alignment) return first.alignment;
    if (story.ma_tinh >= story.dao_tam + 10) return 'ma';
    if (story.dao_tam >= story.ma_tinh + 10) return 'chinh';
    return 'ky';
  }
  return null;
}

export interface AverageStoryAlignmentInfo {
  label: string;
  resolvedPath: StoryPath | null;
  averageScore: number;
  totalChoices: number;
  counts: { chinh: number; ky: number; ma: number };
}

/** Tính Đạo Lộ Tu Hành dựa theo trung bình cộng các lựa chọn (Chính +1, Kỳ 0, Ma -1) trong cốt truyện. */
export function computeAverageStoryAlignment(story?: StoryState): AverageStoryAlignmentInfo {
  const counts = { chinh: 0, ky: 0, ma: 0 };
  const entries = story?.path_history ? Object.values(story.path_history) : [];
  for (const p of entries) {
    if (p === 'chinh' || p === 'ky' || p === 'ma') {
      counts[p] += 1;
    }
  }
  const totalChoices = counts.chinh + counts.ky + counts.ma;
  if (totalChoices === 0) {
    const fallbackPath = getResolvedStoryPath(story);
    if (!fallbackPath) {
      return {
        label: 'Sơ Nhập Đạo Đồ',
        resolvedPath: null,
        averageScore: 0,
        totalChoices: 0,
        counts,
      };
    }
    return {
      label:
        fallbackPath === 'chinh'
          ? '☀️ Chính Đạo Tiên Đồ'
          : fallbackPath === 'ma'
          ? '🩸 Ma Đạo Bá Đồ'
          : '☯️ Kỳ Đạo Trung Dung',
      resolvedPath: fallbackPath,
      averageScore: fallbackPath === 'chinh' ? 1 : fallbackPath === 'ma' ? -1 : 0,
      totalChoices: 0,
      counts,
    };
  }

  const averageScore = (counts.chinh * 1 + counts.ky * 0 + counts.ma * -1) / totalChoices;
  let resolvedPath: StoryPath = 'ky';
  let label = '☯️ Kỳ Đạo Trung Dung';
  if (averageScore >= 0.35) {
    resolvedPath = 'chinh';
    label = '☀️ Chính Đạo Tiên Đồ';
  } else if (averageScore <= -0.35) {
    resolvedPath = 'ma';
    label = '🩸 Ma Đạo Bá Đồ';
  }

  return {
    label,
    resolvedPath,
    averageScore: Math.round(averageScore * 100) / 100,
    totalChoices,
    counts,
  };
}

export interface StageSituation {
  title: string;
  summary: string;
}

export function getStageSituation(stageNum: number, profile: PlayerProfile): StageSituation {
  const coord = getStageChapterCoord(stageNum);
  const localStage = coord.stageInChapter;
  const name = profile.username;
  const isNguThu = profile.faction === 'NguThu';
  const aptName = getAptitudeDisplayName(profile.faction, profile.aptitude_tier || 'HaPham');
  const leadUnit = isNguThu
    ? profile.active_pets?.[0]?.name || 'Linh Thú Đồng Hành'
    : profile.active_gus?.[0]?.name || 'Bản Mệnh Cổ';
  const arcPrefix = coord.chapterNum === 1 ? '' : `[Chương ${coord.chapterNum} • ${coord.arc.title}] `;

  const situations: StageSituation[] = [
    {
      title: `Chương ${coord.chapterNum} • Ải 1 • ${coord.chapterNum === 1 ? 'Khinh Khi Ngoại Môn & Sơ Tâm Lập Đạo' : `${coord.arc.title} — Khai Mở Tân Chương`}`,
      summary:
        coord.chapterNum === 1
          ? isNguThu
            ? `Trong ngoại môn đại hội, trưởng lão thấy ${name} mang ${aptName} liền cắt giảm phân nửa linh thạch. Đêm khuya, cùng [${leadUnit}] đánh bại tên ác bá Vương Hổ tại khe đá sau núi để mở ra 3 con đường tu đạo phía trước!`
            : `Giữa gia tộc Cổ Nguyệt, tộc nhân cười nhạo ${name} chỉ mang ${aptName}. Đêm mưa tầm tã, thúc giục [${leadUnit}] đánh bại Vương Hổ để đoạt cơ duyên đầu tiên và mở ra ngã rẽ Tam Đạo!`
          : `${arcPrefix}${name} cùng [${leadUnit}] đặt chân tới biên giới ${coord.arc.title}. Đánh bại kẻ trấn thủ cửa ải đầu tiên để khai mở 3 nhánh Tam Đạo cho Chương ${coord.chapterNum}!`,
    },
    {
      title: `Chương ${coord.chapterNum} • Ải 2 • Cổ Động Mê Vụ & Tàn Niệm Tâm Ma`,
      summary: `${arcPrefix}Bước vào địa giới mới, ${name} cùng [${leadUnit}] tiến vào tòa cổ động phủ đầy sương mù. Trên thạch đài đặt bí tịch cổ xưa, xung quanh bị tàn niệm Tâm Ma bao phủ cùng những cường giả khác đang dòm ngó.`,
    },
    {
      title: `Chương ${coord.chapterNum} • Ải 3 • Thương Đoàn Gặp Nạn Tại Hắc Phong Cốc`,
      summary: `${arcPrefix}Thương đoàn chở đầy linh tài và bảo vật triệu hồi đang bị mai phục giữa hẻm núi. Cả hai phe đã kiệt sức — ${name} và [${leadUnit}] sẽ giải cứu, đánh tráo hay quét sạch tất cả?`,
    },
    {
      title: `Chương ${coord.chapterNum} • Ải 4 • Đấu Giá Hội Vạn Bảo Thành & Mật Tàng Ngầm`,
      summary: `${arcPrefix}Đấu giá hội Thiên Bảo rúng động khi xuất hiện tin đồn về kho báu thượng cổ ẩn dưới hầm ngầm. Các trưởng lão Hắc Sát và thế lực ngầm đang bày sát cục vây quanh quảng trường thành.`,
    },
    {
      title: `Chương ${coord.chapterNum} • Ải 5 • Tam Vương Truyền Thừa — Ba Cột Lửa Thiên Địa`,
      summary: `${arcPrefix}Truyền thừa Tam Vương trăm năm mở một lần! Dung nham cuồn cuộn dưới chân, hàng trăm cao thủ Chính – Ma đang chém giết tranh giành lối vào mật điện.`,
    },
    {
      title: `Chương ${coord.chapterNum} • Ải 6 • Nghĩa Thiên Sơn & Lõi Tiên Cổ Ốc`,
      summary: `${arcPrefix}Khói lửa ngút trời trên đỉnh Nghĩa Thiên Sơn! Hai phe Chính – Ma tổng động viên tranh đoạt lõi Tiên Cổ Ốc mới xuất thế. Một quyết định ứng xử của ${name} sẽ định đoạt chiến lợi phẩm toàn trường.`,
    },
    {
      title: `Chương ${coord.chapterNum} • Ải 7 • Huyền Băng Tế Đàn Dưới Bạch Cốt Sơn`,
      summary: `${arcPrefix}Hàn khí thấu xương bao trùm tế đàn băng ngọc sâu trong Bạch Cốt Sơn Động. Tàn hồn Cổ Ma vừa tỉnh giấc cất lời dụ dỗ ký kết khế ước đổi lấy sức mạnh đột phá.`,
    },
    {
      title: `Chương ${coord.chapterNum} • Ải 8 • Bát Thập Bát Giác Chân Dương Thánh Tháp`,
      summary: `${arcPrefix}Tòa tháp hoàng kim 88 tầng giáng lâm Bắc Nguyên. Khí Linh cổ xưa canh giữ tầng cao nhất, trong khi mắt trận dưới đáy tháp đang lộ ra khe nứt không gian.`,
    },
    {
      title: `Chương ${coord.chapterNum} • Ải 9 • Vạn Kiếm Trũng & Cửu U Ma Điện`,
      summary: `${arcPrefix}Trước ngưỡng cửa chung kết Chương ${coord.chapterNum}, thiên địa rung chuyển giữa hai cực Vạn Kiếm Chính Khí và Cửu U Ma Uyên. ${name} cần dốc toàn lực tích lũy át chủ bài trước khi đối đầu Boss Chương!`,
    },
    {
      title: `Chương ${coord.chapterNum} • Ải 10 (BOSS CHƯƠNG) • ${coord.chapterNum === TOTAL_STORY_ARCS ? 'Cửu Thiên Luân Hồi Chung Cực Chiến' : `Quyết Chiến Chủ Tể ${coord.arc.title}`}`,
      summary: `${arcPrefix}Khoảnh khắc định đoạt Chương ${coord.chapterNum} đã tới! Với tư chất ${aptName} cùng [${leadUnit}], ${name} đối mặt Boss tối thượng của chương. Chính Đạo cứu thế, Kỳ Đạo siêu thoát hay Ma Đạo độc tôn — tất cả nằm ở lựa chọn này!`,
    },
  ];
  return situations[localStage - 1];
}

export interface StageBranchNode {
  stageNum: number;
  path: StoryPath;
  stageName: string;
  rewardTag: string;
  approachTitle: string;
  approachDesc: string;
  personalStory: string;
  rewardBreakdown: string[];
  outcomeText: string;
  tierHighlight: 'jackpot' | 'rich' | 'standard';
  bonusRewards: {
    exp: number;
    stones: number;
    tickets?: number;
    tay_tuy?: number;
    huyet_chau?: number;
    breakthroughArtifactQty?: number;
    foodQty?: number;
    dao_tam?: number;
    ma_tinh?: number;
    co_duyen?: number;
  };
}

export function getBranchPersonalStory(stageNum: number, path: StoryPath, profile: PlayerProfile): string {
  const coord = getStageChapterCoord(stageNum);
  const localCh = coord.stageInChapter;
  const name = profile.username || 'Ta';
  const leadUnit =
    profile.faction === 'NguThu'
      ? profile.active_pets[0]?.name || profile.active_pets[0]?.species || 'Linh Thú chủ lực'
      : profile.active_gus[0]?.name || 'Cổ Trùng chủ lực';

  const stories: Record<number, Record<StoryPath, string>> = {
    1: {
      chinh: `${name} giữ vững đạo tâm tại cửa ải đầu Chương ${coord.chapterNum}, dẫn [${leadUnit}] nghênh chiến trực diện để lập uy chính đạo.`,
      ky: `${name} quan sát thế công của đối thủ ở cửa ải đầu Chương ${coord.chapterNum}, cùng [${leadUnit}] nhử địch vào góc hẹp rồi tung chiêu chế ngự gọn gàng.`,
      ma: `${name} ánh mắt lạnh băng, thúc giục [${leadUnit}] dồn sát khí áp đảo hoàn toàn kẻ khiêu khích ngay từ chiêu đầu.`,
    },
    2: {
      chinh: `Giữa Sơn Động Tàn Tích âm u, ${name} cùng [${leadUnit}] vận Thanh Tâm Quyết xua tan oán khí, giữ gìn cổ bi truyền thừa rồi trực diện hộ thú giữ động để nhận hậu lễ.`,
      ky: `${name} không vội giao tranh mà men theo vách đá ẩm rêu giải mã phù văn cổ, âm thầm ghi chép bí pháp rồi lách qua khe trận để bảo toàn lực lượng.`,
      ma: `${name} mặc kệ phong ấn cảnh báo, điều [${leadUnit}] phá tan bích chắn mật khố và bức bách hộ thú giao ra toàn bộ vé triệu hồi cùng Huyết Châu.`,
    },
    3: {
      chinh: `Nghe tiếng kêu cứu dưới Hắc Phong Cốc, ${name} hiệu lệnh [${leadUnit}] lao thẳng vào vòng vây giải cứu thương đoàn Chính Phái, lấy đức phục người.`,
      ky: `${name} giăng màn sương ảo ảnh che mắt cả sơn tặc lẫn hộ vệ, cùng [${leadUnit}] lặng lẽ hoán đổi hòm bảo vật thật rồi rút êm như bóng gió.`,
      ma: `${name} ẩn mình trên vách núi chờ hai phe sơn tặc – hộ vệ kiệt sức, rồi thúc [${leadUnit}] ập xuống quét sạch chiến trường, thu trọn cả hai kho hàng.`,
    },
    4: {
      chinh: `Tại Vạn Bảo Phường Thị náo nhiệt, ${name} bước thẳng lên đài vạch trần bẫy sát trận của trưởng lão hắc ám, cùng [${leadUnit}] giữ trật tự đại hội đấu giá.`,
      ky: `${name} bỏ qua đám đông tranh giành trên sàn đấu, cùng [${leadUnit}] lần theo mạch linh khí ẩn xuống mật thất dưới hầm để giải mã cơ quan bí tàng.`,
      ma: `${name} lợi dụng tiếng reo hò hỗn loạn ngoài cổng, dẫn [${leadUnit}] đột nhập thẳng kho hậu cần ban đêm để vét sạch vé quay và lương thảo thượng hạng.`,
    },
    5: {
      chinh: `Trước biển dung nham Tam Vương Truyền Thừa, ${name} và [${leadUnit}] xông thẳng qua cửa chính diện gánh trọn hỏa diễm thử thách, đường hoàng tiếp nhận bảo ấn cổ.`,
      ky: `${name} tinh tế nhận ra khe hở trận đồ trên vòm hang, cùng [${leadUnit}] kích hoạt cánh cửa ẩn ít ai biết để lấy trọn kho tàng bí truyền.`,
      ma: `${name} đánh sập hành lang rút lui của các đối thủ cạnh tranh, cùng [${leadUnit}] độc chiếm toàn bộ huyết khố và linh thảo ngàn năm dưới điện cổ.`,
    },
    6: {
      chinh: `Trên đỉnh Nghĩa Thiên Sơn khói lửa, ${name} đứng về phía minh quân hộ vệ đại trận, dẫn [${leadUnit}] công kích chính diện để ổn định lõi Tiên Cổ Ốc.`,
      ky: `${name} đứng ngoài vòng xoáy chém giết, đợi lõi Tiên Cổ Ốc rung động cực hạn mới tung lưới thời không cùng [${leadUnit}] thu gọn báu vật vào tay.`,
      ma: `${name} mặc kệ liên minh tan vỡ, điều [${leadUnit}] càn quét tầng ngoài thu gom sát khí chiến trường luyện hóa thành Huyết Tinh Ma Châu.`,
    },
    7: {
      chinh: `Đối diện lời thì thầm dụ dỗ của tàn hồn Cổ Ma bên Huyền Băng Tế Đàn, ${name} giữ vững bản tâm, cùng [${leadUnit}] thanh tẩy hàn độc và thu phục bảo vật chân chính.`,
      ky: `${name} giả vờ lắng nghe khế ước để dò ra nhược điểm của tế đàn băng, rồi bất ngờ cùng [${leadUnit}] đảo ngược trận nhãn hòng trục lợi không ràng buộc.`,
      ma: `${name} không chút do dự dùng ma niệm ép ngược tàn hồn Cổ Ma khuất phục, cùng [${leadUnit}] cướp phá toàn bộ kho triệu hồi dưới đáy băng động.`,
    },
    8: {
      chinh: `Trong Chân Dương Thánh Tháp 88 tầng, ${name} cùng [${leadUnit}] đường hoàng vượt từng ải khảo nghiệm của Khí Linh để chứng minh tư chất chính thống.`,
      ky: `${name} phát hiện khe nứt không gian dưới đáy tháp, lặng lẽ dẫn [${leadUnit}] men theo đường tắt xuyên thẳng vào tầng cất giữ bí bảo.`,
      ma: `${name} thẳng tay phá hủy mắt trận phong ấn tầng thấp, thúc [${leadUnit}] đánh bật mọi đối thủ tranh tháp để vơ vét trọn bộ tài nguyên đỉnh cao.`,
    },
    9: {
      chinh: `Trước ngưỡng cửa quyết chiến ở Vạn Kiếm Trũng, ${name} quy tụ kiếm khí hào nhiên cùng [${leadUnit}] rèn giũa chiến ý, sẵn sàng nghênh chiến trận cuối.`,
      ky: `${name} điều hòa hai luồng kiếm khí – ma uy đối nghịch, cùng [${leadUnit}] mở ra khe nối ẩn để bổ sung bảo vật đột phá và Tẩy Tủy trước giờ G.`,
      ma: `${name} hấp thu cả ma uy Cửu U vào thân, cùng [${leadUnit}] càn quét kho hậu cần chiến trường để tích trữ tối đa tài nguyên bùng nổ.`,
    },
    10: {
      chinh: `Khoảnh khắc chung cực trước Boss Cuối, ${name} giương cao cờ Chính Đạo, cùng [${leadUnit}] dốc toàn bộ tu vi trấn áp hỗn loạn và tái lập trật tự Cửu Thiên.`,
      ky: `${name} nhìn thấu quỹ đạo Luân Hồi của Boss Cuối, cùng [${leadUnit}] bày trận siêu thoát đoạt lấy quyền chưởng khống vận mệnh khỏi Thiên – Ma.`,
      ma: `${name} ngạo nghễ bước lên đỉnh Luân Hồi, cùng [${leadUnit}] nghịch thiên đoạt đạo, ép Boss Cuối quỳ phục để chứng thành Chí Tôn độc tôn.`,
    },
  };
  return stories[localCh]?.[path] || '';
}

export function getStageTreeBranches(stageNum: number, profile: PlayerProfile): StageBranchNode[] {
  const coord = getStageChapterCoord(stageNum);
  const ch = coord.globalStage;
  const stageInCh = coord.stageInChapter;
  const upcomingArt = getUpcomingBreakthroughArtifact(profile);
  const artIcon = upcomingArt?.icon || '💎';
  const artShortName = upcomingArt ? upcomingArt.name : 'Vật Phẩm Đột Phá';
  const isNguThu = profile.faction === 'NguThu';
  const foodIcon = isNguThu ? '🍑' : '☠️';
  const foodShort = isNguThu ? 'Chu Quả Ngàn Năm' : 'Thiên Niên Độc Thảo';
  const artQty = ch >= 21 ? 5 : ch >= 11 ? 4 : ch >= 5 ? 3 : 2;
  const foodQty = ch >= 16 ? 4 : ch >= 6 ? 3 : 2;
  const baseExp = 45 + ch * 28;
  const baseStones = 50 + ch * 32;
  const pattern = (stageInCh - 1) % 5;

  const makeNode = (
    path: StoryPath,
    rewardTag: string,
    approachTitle: string,
    approachDesc: string,
    rewardBreakdown: string[],
    outcomeText: string,
    tierHighlight: StageBranchNode['tierHighlight'],
    bonusRewards: StageBranchNode['bonusRewards']
  ): StageBranchNode => ({
    stageNum: ch,
    path,
    stageName: `Ch.${coord.chapterNum} • Ải ${stageInCh} • ${BRANCH_STAGE_NAMES[path][stageInCh - 1] || `Ải ${stageInCh}`}`,
    rewardTag,
    approachTitle,
    approachDesc,
    personalStory: getBranchPersonalStory(ch, path, profile),
    rewardBreakdown,
    outcomeText,
    tierHighlight,
    bonusRewards,
  });

  if (pattern === 0) {
    // Pattern 0 (Ải 1, 6): Kỳ Đạo bứt phá nhiều quà nhất!
    return [
      makeNode(
        'chinh',
        `✨ +${baseExp} Tu Vi • +1 🌿 Tẩy Tủy`,
        'Đường Hoàng Tịnh Hóa',
        'Chính diện phá tan sát trận địch để bảo vệ linh mạch chung, nhận tán thưởng từ đồng đạo Chính Phái.',
        [`✨ +${baseExp} Tu Vi`, `🌿 +1 Tẩy Tủy`, `💎 +${baseStones} Thạch`, '💚 +12 Đạo Tâm'],
        `Giữ vững chính khí, thanh danh lan rộng khắp vùng và nhận hậu lễ Chính Đạo.`,
        'standard',
        { exp: baseExp, stones: baseStones, tay_tuy: 1, dao_tam: 12 }
      ),
      makeNode(
        'ky',
        `🎟️ +3 Vé Quay • +${Math.round(baseStones * 1.4)} Thạch`,
        'Bày Trận Ngư Ông Đắc Lợi',
        'Án binh quan sát kẽ hở thế trận, tung ảo trận khóa chặt đường lui để thu trọn kho vé triệu hồi bí mật.',
        [`🎟️ +3 Vé Quay`, `💎 +${Math.round(baseStones * 1.4)} Thạch`, `✨ +${baseExp + 20} Tu Vi`, '🧭 +16 Cơ Duyên'],
        `Không tốn sức dư thừa mà gom trọn bảo kho Kỳ Đạo với +3 Vé Quay quý hiếm!`,
        'jackpot',
        { exp: baseExp + 20, stones: Math.round(baseStones * 1.4), tickets: 3, co_duyen: 16 }
      ),
      makeNode(
        'ma',
        `🩸 +2 Huyết Châu • +${Math.round(baseStones * 1.15)} Thạch`,
        'Cưỡng Đoạt Huyết Khí',
        'Ra tay tàn nhẫn bẻ gãy phòng tuyến đối phương và hấp thu sát khí chiến trường ngưng tụ Huyết Châu.',
        [`🩸 +2 Huyết Châu`, `💎 +${Math.round(baseStones * 1.15)} Thạch`, `✨ +${baseExp} Tu Vi`, '🔥 +14 Ma Tính'],
        `Thu về Huyết Tinh Ma Châu đậm đặc sau màn giao tranh đẫm máu.`,
        'standard',
        { exp: baseExp, stones: Math.round(baseStones * 1.15), huyet_chau: 2, ma_tinh: 14 }
      ),
    ];
  }

  if (pattern === 1) {
    // Pattern 1 (Ải 2, 7): HAI CON ĐƯỜNG HẬU HĨNH NGANG NHAU (Vật phẩm đột phá + Đồ ăn vs 3 Vé Quay)!
    return [
      makeNode(
        'chinh',
        `${artIcon} +${artQty} ${artShortName} • ${foodIcon} +${foodQty} Thức Ăn`,
        'Hộ Pháp Nhận Truyền Thừa Cổ',
        `Vận Thanh Tâm Quyết hóa giải tàn niệm và thu giữ trọn vẹn ${artQty} ${artShortName} giúp bạn đột phá cảnh giới tiếp theo kèm thức ăn bồi bổ đồng hành.`,
        [
          `${artIcon} +${artQty} ${artShortName}`,
          `${foodIcon} +${foodQty} ${foodShort}`,
          `✨ +${baseExp + 25} Tu Vi`,
          `💎 +${baseStones} Thạch`,
        ],
        `Truyền thừa cổ xưa mở ra mang lại +${artQty} ${artShortName} & +${foodQty} ${foodShort}!`,
        'rich',
        { exp: baseExp + 25, stones: baseStones, breakthroughArtifactQty: artQty, foodQty, dao_tam: 14 }
      ),
      makeNode(
        'ky',
        `✨ +${Math.round(baseExp * 1.1)} Tu Vi • +1 🌿 Tẩy Tủy`,
        'Quan Sát Giải Cổ Văn',
        'Tránh đụng độ lực lượng chủ lực, lặng lẽ sao chép tâm pháp trên thạch bích để bồi bổ căn cơ an toàn.',
        [`✨ +${Math.round(baseExp * 1.1)} Tu Vi`, '🌿 +1 Tẩy Tủy', `💎 +${baseStones} Thạch`, '🧭 +10 Cơ Duyên'],
        `Âm thầm lĩnh ngộ bí quyết cổ văn và rút lui bình an.`,
        'standard',
        { exp: Math.round(baseExp * 1.1), stones: baseStones, tay_tuy: 1, co_duyen: 10 }
      ),
      makeNode(
        'ma',
        `🎟️ +3 Vé Quay • 🩸 +2 Huyết Châu`,
        'Thôn Phệ Bí Khố Hắc Ám',
        'Đánh úp những kẻ tranh bảo kiệt sức, phá tan phong ấn để cướp sạch +3 Vé Quay triệu hồi và Huyết Tinh Ma Châu.',
        ['🎟️ +3 Vé Quay', '🩸 +2 Huyết Châu', `💎 +${Math.round(baseStones * 1.2)} Thạch`, `✨ +${baseExp + 15} Tu Vi`],
        `Cướp gọn bí khố hắc ám, bỏ túi +3 Vé Quay & +2 Huyết Tinh Ma Châu!`,
        'rich',
        { exp: baseExp + 15, stones: Math.round(baseStones * 1.2), tickets: 3, huyet_chau: 2, ma_tinh: 16 }
      ),
    ];
  }

  if (pattern === 2) {
    // Pattern 2 (Ải 3, 8): Ma Đạo bứt phá cực lớn!
    return [
      makeNode(
        'chinh',
        `${artIcon} +1 ${artShortName} • +${baseExp} Tu Vi`,
        'Chính Nghĩa Giải Vây',
        'Bảo vệ thương đoàn vượt hiểm cảnh để nhận tạ lễ hữu nghị và 1 bảo vật đột phá.',
        [`${artIcon} +1 ${artShortName}`, `✨ +${baseExp} Tu Vi`, `💎 +${baseStones} Thạch`, '💚 +12 Đạo Tâm'],
        `Thương đoàn tri ân gửi tặng ${artShortName} và Linh/Nguyên Thạch.`,
        'standard',
        { exp: baseExp, stones: baseStones, breakthroughArtifactQty: 1, dao_tam: 12 }
      ),
      makeNode(
        'ky',
        `🎟️ +1 Vé Quay • +${Math.round(baseStones * 1.15)} Thạch`,
        'Ảo Trận Đánh Tráo Bảo Vật',
        'Thả màn sương đánh tráo xe hàng thật lấy rương rỗng rồi biến mất giữa hỗn loạn.',
        ['🎟️ +1 Vé Quay', `💎 +${Math.round(baseStones * 1.15)} Thạch`, `✨ +${baseExp} Tu Vi`, '🧭 +12 Cơ Duyên'],
        `Đánh tráo thành công không gây thù oán lớn nhưng thu hoạch vừa phải.`,
        'standard',
        { exp: baseExp, stones: Math.round(baseStones * 1.15), tickets: 1, co_duyen: 12 }
      ),
      makeNode(
        'ma',
        `🎟️ +3 Vé • 🩸 +2 Huyết Châu • +${Math.round(baseStones * 1.6)} Thạch`,
        'Đục Nước Béo Cò • Quét Sạch Hai Phe',
        'Chờ sơn tặc và hộ vệ lưỡng bại câu thương rồi xuống tay thu gom toàn bộ xe hàng cao cấp lẫn kho vé bí mật!',
        ['🎟️ +3 Vé Quay', '🩸 +2 Huyết Châu', `💎 +${Math.round(baseStones * 1.6)} Thạch`, `✨ +${Math.round(baseExp * 1.3)} Tu Vi`],
        `Thu hoạch cực đại kiểu Ma Đạo: +3 Vé Quay, +2 Huyết Châu & núi Thạch khổng lồ!`,
        'jackpot',
        {
          exp: Math.round(baseExp * 1.3),
          stones: Math.round(baseStones * 1.6),
          tickets: 3,
          huyet_chau: 2,
          ma_tinh: 18,
        }
      ),
    ];
  }

  if (pattern === 3) {
    // Pattern 3 (Ải 4, 9): HAI CON ĐƯỜNG HẬU HĨNH NGANG NHAU (Kỳ Đạo Đột Phá+Tẩy Tủy vs Ma Đạo Vé+Đồ Ăn)!
    return [
      makeNode(
        'chinh',
        `✨ +${Math.round(baseExp * 1.2)} Tu Vi • 🎟️ +1 Vé Quay`,
        'Tố Cáo Sát Cục Công Khai',
        'Báo tin phá mưu đồ trưởng lão hắc ám trước quần hùng để bảo toàn trật tự phiên đấu giá.',
        [`✨ +${Math.round(baseExp * 1.2)} Tu Vi`, '🎟️ +1 Vé Quay', `💎 +${baseStones} Thạch`, '💚 +14 Đạo Tâm'],
        `Uy danh Chính Đạo vang dội nhưng đa phần bảo vật thuộc về các đại tông môn.`,
        'standard',
        { exp: Math.round(baseExp * 1.2), stones: baseStones, tickets: 1, dao_tam: 14 }
      ),
      makeNode(
        'ky',
        `${artIcon} +${artQty} ${artShortName} • 🌿 +2 Tẩy Tủy`,
        'Khám Phá Mật Thất Dưới Sàn Đấu Giá',
        `Bỏ qua ồn ào trên đài, lặng lẽ giải mã cơ quan hầm ngầm để lấy +${artQty} ${artShortName} và +2 Tẩy Tủy Linh Dịch.`,
        [`${artIcon} +${artQty} ${artShortName}`, '🌿 +2 Tẩy Tủy', `✨ +${baseExp + 25} Tu Vi`, `💎 +${baseStones + 30} Thạch`],
        `Mật thất dưới hầm ngầm mang về +${artQty} ${artShortName} & +2 Tẩy Tủy quý giá!`,
        'rich',
        { exp: baseExp + 25, stones: baseStones + 30, breakthroughArtifactQty: artQty, tay_tuy: 2, co_duyen: 16 }
      ),
      makeNode(
        'ma',
        `🎟️ +3 Vé Quay • ${foodIcon} +${foodQty + 1} Thức Ăn`,
        'Tập Kích Kho Hậu Cần Trong Đêm',
        'Lợi dụng lúc Chính – Ma hỗn chiến ngoài cổng, đột nhập kho hậu cần cướp sạch vé triệu hồi và đồ ăn thượng hạng cho đồng hành.',
        ['🎟️ +3 Vé Quay', `${foodIcon} +${foodQty + 1} ${foodShort}`, `💎 +${Math.round(baseStones * 1.25)} Thạch`, `✨ +${baseExp + 15} Tu Vi`],
        `Kho hậu cần bị vét sạch: +3 Vé Quay & +${foodQty + 1} ${foodShort} về tay!`,
        'rich',
        { exp: baseExp + 15, stones: Math.round(baseStones * 1.25), tickets: 3, foodQty: foodQty + 1, ma_tinh: 16 }
      ),
    ];
  }

  // Pattern 4 (Ải 5, 10): CẢ 3 NHÁNH ĐỀU HẬU HĨNH THEO 3 HƯỚNG TƯƠNG ĐƯƠNG!
  return [
    makeNode(
      'chinh',
      `${artIcon} +${artQty + 1} ${artShortName} • 🌿 +2 Tẩy Tủy`,
      'Tôi Luyện Chính Khí & Tiếp Nhận Bảo Ấn',
      `Vượt qua thử thách khắc nghiệt trực diện để nhận tới +${artQty + 1} ${artShortName} thăng cảnh giới lớn và +2 Tẩy Tủy cải mệnh.`,
      [`${artIcon} +${artQty + 1} ${artShortName}`, '🌿 +2 Tẩy Tủy', `✨ +${Math.round(baseExp * 1.35)} Tu Vi`, `💎 +${baseStones + 40} Thạch`],
      `Công thành danh toại, rinh về +${artQty + 1} ${artShortName} & Tu Vi tăng vọt!`,
      'rich',
      { exp: Math.round(baseExp * 1.35), stones: baseStones + 40, breakthroughArtifactQty: artQty + 1, tay_tuy: 2, dao_tam: 18 }
    ),
    makeNode(
      'ky',
      `🎟️ +3 Vé Quay • 🌿 +2 Tẩy Tủy • +${baseExp + 40} Tu Vi`,
      'Mở Cánh Cửa Ẩn Độc Độc Nhất',
      'Giải cổ văn mở khóa kho tàng ẩn giấu chứa cả +3 Vé Quay, +2 Tẩy Tủy lẫn lượng Tu Vi dồi dào.',
      ['🎟️ +3 Vé Quay', '🌿 +2 Tẩy Tủy', `✨ +${baseExp + 40} Tu Vi`, `💎 +${baseStones + 60} Thạch`],
      `Cánh cửa ẩn Kỳ Đạo ban tặng trọn bộ +3 Vé Quay & +2 Tẩy Tủy!`,
      'jackpot',
      { exp: baseExp + 40, stones: baseStones + 60, tickets: 3, tay_tuy: 2, co_duyen: 20 }
    ),
    makeNode(
      'ma',
      `${foodIcon} +${foodQty + 1} Thức Ăn • 🩸 +2 Huyết Châu • +${Math.round(baseStones * 1.6)} Thạch`,
      'Đoạt Trọn Huyết Khố & Lương Thảo Chiến Trường',
      'Phá hủy lối thoát đối thủ để chiếm trọn kho tài nguyên khổng lồ, Huyết Châu và thức ăn cao cấp nuôi Cổ/Linh Thú.',
      [`${foodIcon} +${foodQty + 1} ${foodShort}`, '🩸 +2 Huyết Châu', `💎 +${Math.round(baseStones * 1.6)} Thạch`, `✨ +${baseExp + 30} Tu Vi`],
      `Độc chiếm kho tài nguyên khổng lồ nuôi dưỡng đội hình lên đỉnh phong!`,
      'rich',
      { exp: baseExp + 30, stones: Math.round(baseStones * 1.6), huyet_chau: 2, foodQty: foodQty + 1, ma_tinh: 20 }
    ),
  ];
}

const BRANCH_STAGE_NAMES: Record<StoryPath, string[]> = {
  chinh: [
    'Thanh Vân Khởi Nguyên',
    'Thanh Tâm Cổ Động',
    'Hắc Phong Hộ Thương',
    'Thiên Bảo Trừ Gian',
    'Tam Vương Chính Khí',
    'Nghĩa Thiên Minh Hội',
    'Bạch Cốt Tịnh Hóa',
    'Chân Dương Thánh Tháp',
    'Vạn Kiếm Quy Tông',
    'Huyết Hải Tru Ma Điện',
  ],
  ky: [
    'Thanh Vân Khởi Nguyên',
    'Mê Vụ Cổ Động',
    'Hắc Phong Đổi Bảo',
    'Vạn Bảo Ngầm Đấu',
    'Tam Vương Tứ Môn',
    'Huyền Băng Mật Khố',
    'Nghĩa Thiên Kỳ Cục',
    'Chân Dương Phá Trận',
    'Vô Cực Thiên Đình',
    'Túc Mệnh Luân Hồi Giới',
  ],
  ma: [
    'Thanh Vân Khởi Nguyên',
    'Thôn Tâm Ma Động',
    'Hắc Phong Huyết Kiếp',
    'Vạn Bảo Huyết Sát',
    'Tam Vương Luyện Hồn',
    'Bạch Cốt Huyết Đàn',
    'Nghĩa Thiên Đồ Thành',
    'Chân Dương Đoạt Lõi',
    'Cửu U Ma Quân Đàn',
    'Cửu Thiên Phá Đế Cung',
  ],
};

export function getBranchStageNames(path: StoryPath | null): string[] {
  if (path && BRANCH_STAGE_NAMES[path]) return BRANCH_STAGE_NAMES[path];
  return [
    'Thanh Vân Khởi Nguyên',
    ...Array.from({ length: 9 }, (_, i) => `Ngã Rẽ Tam Đạo • Ải ${i + 2}`),
  ];
}

export function createInitialStoryState(): StoryState {
  return {
    dao_tam: 10,
    ma_tinh: 0,
    co_duyen: 5,
    destiny_points: 0,
    chapters_completed: 0,
    locked_path: null,
    path_history: {},
    completed_paths: [],
    chronicle: [],
    unlocked_ending: null,
  };
}

export interface StoryChoice {
  id: string;
  label: string;
  alignment: StoryPath;
  hint: string;
  outcomeText: string;
  isForkDecision?: boolean;
  deltas: {
    destiny: number;
    dao_tam?: number;
    ma_tinh?: number;
    co_duyen?: number;
    exp?: number;
    stones?: number;
    tickets?: number;
    tay_tuy?: number;
    huyet_chau?: number;
  };
}

export interface StoryBoss {
  stageNumber: number;
  bossName: string;
  bossRealm: string;
  unitName: string;
  bossPortrait?: string;
  faction: Faction;
  recommendedCp: number;
  maxHp: number;
  atk: number;
  def: number;
  skillName: string;
  ultimateName: string;
  taunt: string;
}

export interface DialogueLine {
  speaker: 'player' | 'boss';
  name: string;
  text: string;
}

export interface StageStarRules {
  maxTurns2Star: number;
  maxTurns3Star: number;
  minHpPct3Star: number; // e.g. 70, 75, 80
}

export interface StageDropInfo {
  tuViItemName: string;
  tuViExpGain: number;
  petFoodKey: 'linh_thu_dan' | 'chu_qua' | 'huyet_nhuc';
  petFoodName: string;
  petFoodQty: number;
  guFoodKey: 'food_nguyet_lan' | 'food_thanh_truc' | 'food_hac_tru' | 'food_bach_hoa' | 'food_hoang_kim' | 'food_thien_nien_doc';
  guFoodName: string;
  guFoodQty: number;
  stones: number;
}

export interface ProceduralChapter {
  stageName: string;
  title: string;
  narrative: string;
  boss: StoryBoss;
  choices: StoryChoice[];
  preBattleDialogue: DialogueLine[];
  starRules: StageStarRules;
  drops: StageDropInfo;
  activePath: StoryPath | null;
  isFinalChapter: boolean;
}

export function getStageStarRules(stageNumber: number): StageStarRules {
  if (stageNumber <= 3) {
    return { maxTurns2Star: 12, maxTurns3Star: 9, minHpPct3Star: 70 };
  }
  if (stageNumber <= 7) {
    return { maxTurns2Star: 10, maxTurns3Star: 8, minHpPct3Star: 75 };
  }
  return { maxTurns2Star: 9, maxTurns3Star: 7, minHpPct3Star: 80 };
}

export function getStageDropInfo(stageNumber: number): StageDropInfo {
  const tuViTable = [
    { name: '🧪 Tụ Khí Đan (Hạ Phẩm)', exp: 60 },
    { name: '🧪 Tụ Linh Đan (Trung Phẩm)', exp: 95 },
    { name: '✨ Địa Linh Đan (Thượng Phẩm)', exp: 145 },
    { name: '🌟 Thiên Nguyên Tiên Đan', exp: 220 },
  ];
  const tuViPick = tuViTable[Math.min(tuViTable.length - 1, Math.floor((stageNumber - 1) / 3))];

  const petFoodTable: Array<{ key: StageDropInfo['petFoodKey']; name: string; qty: number }> = [
    { key: 'linh_thu_dan', name: '💊 Linh Thú Đan', qty: 2 },
    { key: 'chu_qua', name: '🍑 Chu Quả Ngàn Năm', qty: 1 },
    { key: 'huyet_nhuc', name: '🍖 Yêu Vương Huyết Nhục', qty: 1 },
  ];
  const petPick = petFoodTable[(stageNumber - 1) % petFoodTable.length];

  const guFoodTable: Array<{ key: StageDropInfo['guFoodKey']; name: string; qty: number }> = [
    { key: 'food_nguyet_lan', name: '🍃 Nguyệt Lan Diệp', qty: 2 },
    { key: 'food_thanh_truc', name: '🍶 Thanh Trúc Tửu', qty: 2 },
    { key: 'food_hac_tru', name: '🥩 Hắc Trư Nhục', qty: 2 },
    { key: 'food_bach_hoa', name: '🍯 Bách Hoa Mật', qty: 2 },
    { key: 'food_hoang_kim', name: '✨ Hoàng Kim Diệp', qty: 1 },
    { key: 'food_thien_nien_doc', name: '☠️ Thiên Niên Độc Thảo', qty: 1 },
  ];
  const guPick = guFoodTable[(stageNumber - 1) % guFoodTable.length];

  return {
    tuViItemName: tuViPick.name,
    tuViExpGain: tuViPick.exp,
    petFoodKey: petPick.key,
    petFoodName: petPick.name,
    petFoodQty: petPick.qty,
    guFoodKey: guPick.key,
    guFoodName: guPick.name,
    guFoodQty: guPick.qty,
    stones: 40 + stageNumber * 18,
  };
}

interface BossStatRow {
  cp: number;
  hp: number;
  atk: number;
  def: number;
  realm: string;
}

const BOSS_STAT_CURVE: BossStatRow[] = [
  // Chương 1 (Ải 1–10): Thanh Vân Khởi Nguyên
  { cp: 980, hp: 255, atk: 38, def: 13, realm: 'Luyện Khí Sơ Kỳ / Nhất Chuyển' },
  { cp: 1320, hp: 410, atk: 54, def: 19, realm: 'Luyện Khí Viên Mãn / Nhị Chuyển' },
  { cp: 1760, hp: 595, atk: 73, def: 28, realm: 'Trúc Cơ Sơ Kỳ / Nhị Chuyển Đỉnh' },
  { cp: 2300, hp: 810, atk: 93, def: 38, realm: 'Trúc Cơ Đỉnh Phong / Tam Chuyển' },
  { cp: 2950, hp: 1080, atk: 116, def: 50, realm: 'Kim Đan Hạ Phẩm / Tứ Chuyển' },
  { cp: 3720, hp: 1410, atk: 142, def: 63, realm: 'Kim Đan Thượng Phẩm / Tứ Chuyển Đỉnh' },
  { cp: 4600, hp: 1790, atk: 171, def: 77, realm: 'Nguyên Anh Sơ Kỳ / Ngũ Chuyển' },
  { cp: 5600, hp: 2220, atk: 202, def: 92, realm: 'Nguyên Anh Đỉnh / Ngũ Chuyển Đỉnh' },
  { cp: 6650, hp: 2700, atk: 234, def: 108, realm: 'Hóa Thần Sơ Kỳ / Lục Chuyển Cổ Tiên' },
  { cp: 7750, hp: 3260, atk: 268, def: 124, realm: 'Hóa Thần Đỉnh (Boss Chương 1)' },
  // Chương 2 (Ải 11–20): Ngũ Vực Phong Vân
  { cp: 8800, hp: 3800, atk: 295, def: 138, realm: 'Luyện Hư Sơ Kỳ / Lục Chuyển Trung Giai' },
  { cp: 9950, hp: 4320, atk: 325, def: 152, realm: 'Luyện Hư Trung Kỳ / Lục Chuyển Đỉnh' },
  { cp: 11150, hp: 4860, atk: 356, def: 167, realm: 'Luyện Hư Đỉnh / Thất Chuyển Sơ Giai' },
  { cp: 12400, hp: 5420, atk: 388, def: 182, realm: 'Hợp Thể Sơ Kỳ / Thất Chuyển Trung Giai' },
  { cp: 13700, hp: 5980, atk: 420, def: 198, realm: 'Hợp Thể Trung Kỳ / Thất Chuyển Cao Giai' },
  { cp: 15000, hp: 6550, atk: 454, def: 214, realm: 'Hợp Thể Hậu Kỳ / Thất Chuyển Đỉnh' },
  { cp: 16350, hp: 7130, atk: 488, def: 230, realm: 'Hợp Thể Đỉnh Phong / Bát Chuyển Sơ Giai' },
  { cp: 17700, hp: 7720, atk: 522, def: 245, realm: 'Đại Thừa Sơ Kỳ / Bát Chuyển Trung Giai' },
  { cp: 19100, hp: 8310, atk: 556, def: 260, realm: 'Đại Thừa Trung Kỳ / Bát Chuyển Cao Giai' },
  { cp: 20500, hp: 8900, atk: 590, def: 275, realm: 'Đại Thừa Đỉnh Phong (Boss Chương 2)' },
  // Chương 3 (Ải 21–30): Cửu Thiên Luân Hồi
  { cp: 22500, hp: 9800, atk: 630, def: 295, realm: 'Độ Kiếp Sơ Kỳ / Bát Chuyển Đỉnh Phong' },
  { cp: 24600, hp: 10800, atk: 678, def: 318, realm: 'Độ Kiếp Trung Kỳ / Cửu Chuyển Sơ Giai' },
  { cp: 26700, hp: 11850, atk: 726, def: 342, realm: 'Độ Kiếp Hậu Kỳ / Cửu Chuyển Trung Giai' },
  { cp: 28850, hp: 12900, atk: 775, def: 366, realm: 'Độ Kiếp Đỉnh Phong / Cửu Chuyển Cao Giai' },
  { cp: 31000, hp: 14000, atk: 825, def: 392, realm: 'Bán Tiên Chi Cảnh / Cửu Chuyển Đỉnh Phong' },
  { cp: 33200, hp: 15100, atk: 876, def: 418, realm: 'Chân Tiên Sơ Kỳ / Á Thập Chuyển' },
  { cp: 35400, hp: 16200, atk: 928, def: 444, realm: 'Kim Tiên Chí Tôn / Thập Chuyển Sơ Khởi' },
  { cp: 37600, hp: 17300, atk: 980, def: 470, realm: 'Thái Ất Tiên Tôn / Thập Chuyển Đại Thành' },
  { cp: 39800, hp: 18400, atk: 1030, def: 495, realm: 'Đại La Đạo Tổ / Chuẩn Vĩnh Sinh' },
  { cp: 42000, hp: 19500, atk: 1080, def: 520, realm: 'Tiên Đế Vĩnh Hằng / Thập Chuyển Chí Tôn (Boss Cuối)' },
];

interface BranchBossFlavor {
  bossName: string;
  petUnit: string;
  guUnit: string;
  bossPortrait?: string;
  skillName: string;
  ultimateName: string;
  taunt: string;
}

const BRANCH_BOSS_TABLE: Record<StoryPath, BranchBossFlavor[]> = {
  chinh: [
    // Ch 2 -> Ch 10 (Càng về sau càng là cường giả nhân loại / tông chủ / cổ tiên)
    {
      bossName: 'Tâm Ma Huyễn Tượng • U Minh Lang',
      petUnit: 'U Minh Thương Lang',
      guUnit: 'Bích Độc Xà Cổ',
      skillName: 'Tâm Ma Huyễn Ảnh',
      ultimateName: 'Vạn Niệm Thực Tâm',
      taunt: 'Bỏ tu hành đi... mở điện thoại lướt giải trí một chút chẳng sướng hơn sao?',
    },
    {
      bossName: 'Hắc Phong Đạo Tặc Thủ Lĩnh • Triệu Cuồng',
      petUnit: 'Tiểu Hỏa Hồ',
      guUnit: 'Ám Ảnh Độn Cổ',
      skillName: 'Hắc Phong Ám Kích',
      ultimateName: 'SÁT CHIÊU: Phong Hỏa Liên Hoàn',
      taunt: 'Đệ tử chính đạo cũng dám một thân chắn ngang Hắc Phong Cốc?',
    },
    {
      bossName: 'Hắc Sát Trưởng Lão • Mặc Cửu U',
      petUnit: 'Xích Giao Huyết Long',
      guUnit: 'Bạch Cốt Thuẫn Cổ',
      bossPortrait: '/assets/boss-ma-tu.jpg',
      skillName: 'Hắc Sát Phá Giáp',
      ultimateName: 'SÁT CHIÊU: Cốt Hải Đao Sơn',
      taunt: 'Muốn bảo vệ Đấu Giá Hội? Bước qua xác lão phu trước đã!',
    },
    {
      bossName: 'Tam Vương Truyền Nhân • Viêm Liệt Chân Nhân',
      petUnit: 'Chu Tước Thánh Điểu',
      guUnit: 'Hồng Liên Huyết Lệ Cổ',
      bossPortrait: '/assets/char-cosu.jpg',
      skillName: 'Tam Vương Phần Thiên',
      ultimateName: 'BIỂN LỬA TAM VƯƠNG',
      taunt: 'Truyền thừa chính thống chỉ công nhận kẻ đạo tâm bất khuất!',
    },
    {
      bossName: 'Nghĩa Thiên Ma Tướng • Huyết Sát Đạo Nhân',
      petUnit: 'Bạch Hổ U Minh',
      guUnit: 'Toàn Lực Dĩ Phó Cổ',
      bossPortrait: '/assets/boss-ma-tu.jpg',
      skillName: 'Huyết Sát Cuồng Trảm',
      ultimateName: 'MA TRẬN: Nghĩa Thiên Phá Quân',
      taunt: 'Chính đạo các ngươi toàn lũ giả nhân giả nghĩa! Tiếp chiêu!',
    },
    {
      bossName: 'Bạch Cốt Ma Quân • Cốt Lão Ma',
      petUnit: 'Băng Tinh Huyền Quy',
      guUnit: 'Băng Phách Tiên Cốt Cổ',
      bossPortrait: '/assets/char-ma-nu-female.jpg',
      skillName: 'Hàn Cốt Trói Buộc',
      ultimateName: 'MA ĐẠO: Bạch Cốt Băng Phong',
      taunt: 'Khí tức chính đạo thật chướng mắt — hóa thành băng cốt ở đây đi!',
    },
    {
      bossName: 'Chân Dương Lâu Chủ • Diệu Âm Tiên Tôn',
      petUnit: 'Kim Sí Đại Bằng',
      guUnit: 'Nguyệt Mang Cổ',
      bossPortrait: '/assets/char-nguthu.jpg',
      skillName: 'Chân Dương Kim Quang',
      ultimateName: 'BÁT THẬP BÁT GIÁC TRẤN ÁP',
      taunt: 'Chứng minh chính khí của ngươi đủ sức kế thừa Chân Dương Lâu!',
    },
    {
      bossName: 'Vạn Kiếm Tông Chủ • Lăng Tiêu Kiếm Tôn',
      petUnit: 'Thái Cổ Thanh Long',
      guUnit: 'Thanh Liên Kiếm Cổ',
      bossPortrait: '/assets/char-kiem-ton-male.jpg',
      skillName: 'Vạn Kiếm Quy Tông',
      ultimateName: 'TIÊN CHIÊU: Cửu Thiên Kiếm Vũ',
      taunt: 'Kiếm của ngươi có đủ quang minh để trảm yêu trừ ma không?',
    },
    {
      bossName: 'Huyết Hải Ma Tổ • Vạn Kiếp Ma Hoàng',
      petUnit: 'Huyền Minh Ứng Long',
      guUnit: 'Hỗn Độn Đế Hoàng Cổ',
      bossPortrait: '/assets/boss-ma-tu.jpg',
      skillName: 'Huyết Hải Phệ Thiên',
      ultimateName: 'CHUNG CỰC MA KIẾP: Vạn Giới Trầm Luân',
      taunt: 'Bản tổ đã luyện hóa chín đại linh mạch! Kẻ chính đạo như ngươi ngăn sao nổi đại kiếp này?!',
    },
  ],
  ky: [
    // Ch 2 -> Ch 10
    {
      bossName: 'Cổ Động Cơ Quan Khôi Lỗi',
      petUnit: 'U Minh Thương Lang',
      guUnit: 'Bích Độc Xà Cổ',
      skillName: 'Bát Quái Liên Kích',
      ultimateName: 'Huyền Môn Tỏa Hồn Trận',
      taunt: 'Người không hiểu biến hóa Âm Dương đừng mong chạm tay vào tàn thư!',
    },
    {
      bossName: 'Hắc Phong Quỷ Sư • Ảnh Tông Mưu Sĩ',
      petUnit: 'Tiểu Hỏa Hồ',
      guUnit: 'Ám Ảnh Độn Cổ',
      skillName: 'Hoán Ảnh Đoạt Bảo',
      ultimateName: 'SÁT CHIÊU: Thiên La Địa Võng',
      taunt: 'Ngươi định làm ngư ông? Lão tử mới là kẻ giăng lưới chờ ngươi!',
    },
    {
      bossName: 'Vạn Bảo Mật Sứ • Kim Diện Kiếm Khách',
      petUnit: 'Xích Giao Huyết Long',
      guUnit: 'Bạch Cốt Thuẫn Cổ',
      bossPortrait: '/assets/char-cosu.jpg',
      skillName: 'Tiên Cơ Ám Tiễn',
      ultimateName: 'SÁT CHIÊU: Phá Bảo Thiên La',
      taunt: 'Đã dám tham gia ván cờ ngầm ở Vạn Bảo Thành thì phải có thực lực giữ mạng!',
    },
    {
      bossName: 'Tứ Tượng Mật Điện • Huyền Cơ Đạo Sĩ',
      petUnit: 'Chu Tước Thánh Điểu',
      guUnit: 'Hồng Liên Huyết Lệ Cổ',
      bossPortrait: '/assets/char-nguthu.jpg',
      skillName: 'Ngũ Hành Chuyển Hoán',
      ultimateName: 'KỲ MÔN: Tam Vương Ẩn Thế Trận',
      taunt: 'Hiếm kẻ tìm thấy cánh cửa thứ tư — vượt qua ta mới lấy được kỳ trân!',
    },
    {
      bossName: 'Huyền Băng Tướng Quân • Băng Lăng Công Tử',
      petUnit: 'Băng Tinh Huyền Quy',
      guUnit: 'Băng Phách Tiên Cốt Cổ',
      bossPortrait: '/assets/char-kiem-ton-male.jpg',
      skillName: 'Hàn Băng Trấn Ngục',
      ultimateName: 'KỲ THUẬT: Tuyệt Địa Băng Phong',
      taunt: 'Kẻ đứng ngoài Chính – Ma như ngươi liệu có gánh nổi mật khố ngàn năm?',
    },
    {
      bossName: 'Nghĩa Thiên Kỳ Chủ • Thiên Cơ Mưu Sĩ',
      petUnit: 'Cửu Vĩ Thiên Hồ',
      guUnit: 'Mộng Điệp Cổ',
      bossPortrait: '/assets/char-ma-nu-female.jpg',
      skillName: 'Mộng Cảnh Loạn Tâm',
      ultimateName: 'KỲ CỤC: Vạn Tượng Đảo Điên',
      taunt: 'Chính hay Ma chỉ là quân cờ! Để xem mưu lược ai cao hơn một bậc!',
    },
    {
      bossName: 'Chân Dương Điện Chủ • Cự Dương Mật Sứ',
      petUnit: 'Kim Sí Đại Bằng',
      guUnit: 'Lôi Đình Cổ',
      bossPortrait: '/assets/boss-thien-dinh-tien.jpg',
      skillName: 'Cửu Cung Phá Trận',
      ultimateName: 'ĐẠI TRẬN: Bát Thập Bát Giác Nghịch Chuyển',
      taunt: 'Phá được mắt trận tầng 88 thì toàn bộ bí bảo Chân Dương thuộc về ngươi!',
    },
    {
      bossName: 'Vô Cực Thiên Đình • Tinh Tú Tiên Tử',
      petUnit: 'Hỗn Độn Bạch Trạch',
      guUnit: 'Xuân Thu Thiền',
      bossPortrait: '/assets/char-ma-nu-female.jpg',
      skillName: 'Thời Gian Nghịch Lưu',
      ultimateName: 'TIÊN CHIÊU: Xuân Thu Luân Chuyển',
      taunt: 'Quá khứ và tương lai đều nằm trong bàn cờ — ngươi dám đặt cược không?',
    },
    {
      bossName: 'Thiên Đạo Chấp Pháp Giả • Túc Mệnh Cổ Tiên',
      petUnit: 'Hỗn Độn Bạch Trạch',
      guUnit: 'Túc Mệnh Cổ',
      bossPortrait: '/assets/boss-thien-dinh-tien.jpg',
      skillName: 'Tơ Mệnh Khóa Hồn',
      ultimateName: 'THIÊN ĐẠO CHUNG CỰC: Túc Mệnh Đoạn Tuyệt',
      taunt: 'Mọi biến số đều phải quy thuận Túc Mệnh! Kẻ Kỳ Đạo siêu thoát như ngươi hôm nay phải bị xóa sổ!',
    },
  ],
  ma: [
    // Ch 2 -> Ch 10
    {
      bossName: 'Tàn Niệm Tâm Ma Vương',
      petUnit: 'U Minh Thương Lang',
      guUnit: 'Bích Độc Xà Cổ',
      skillName: 'Ma Khí Xâm Thực',
      ultimateName: 'Vạn Độc Thực Tâm',
      taunt: 'Muốn nuốt chửng bản tọa để luyện công? Để xem ai thôn phệ ai!',
    },
    {
      bossName: 'Hắc Phong Thiết Huyết Vệ • Vương Sát',
      petUnit: 'Tiểu Hỏa Hồ',
      guUnit: 'Ám Ảnh Độn Cổ',
      skillName: 'Thiết Huyết Sát Trận',
      ultimateName: 'SÁT CHIÊU: Huyết Hỏa Bao Vây',
      taunt: 'Đồ ma đầu tàn nhẫn! Hôm nay bọn ta dù chết cũng kéo ngươi chôn cùng!',
    },
    {
      bossName: 'Chính Đạo Truy Sát Sứ • Lôi Âm Kiếm Sĩ',
      petUnit: 'Bạch Hổ U Minh',
      guUnit: 'Lôi Đình Cổ',
      bossPortrait: '/assets/char-kiem-ton-male.jpg',
      skillName: 'Thiên Lôi Trừng Giới',
      ultimateName: 'CHÍNH ĐẠO: Cửu Tiêu Trảm Ma Lôi',
      taunt: 'Ma đầu! Vạn Bảo Thành đã phát lệnh truy nã ngươi toàn Ngũ Vực!',
    },
    {
      bossName: 'Tam Vương Liên Minh • Lục Thanh Vân',
      petUnit: 'Chu Tước Thánh Điểu',
      guUnit: 'Hồng Liên Huyết Lệ Cổ',
      bossPortrait: '/assets/char-nguthu.jpg',
      skillName: 'Liệt Hỏa Phần Ma',
      ultimateName: 'BIỂN LỬA DIỆT MA',
      taunt: 'Độc chiếm truyền thừa còn muốn diệt khẩu? Các vị đồng đạo, cùng lên!',
    },
    {
      bossName: 'Bạch Cốt Cổ Tôn • U Tuyền Lão Tổ',
      petUnit: 'Băng Tinh Huyền Quy',
      guUnit: 'Băng Phách Tiên Cốt Cổ',
      bossPortrait: '/assets/boss-ma-tu.jpg',
      skillName: 'Bạch Cốt Phản Phệ',
      ultimateName: 'CỔ MA: Vạn Cốt Đảo Hải',
      taunt: 'Dám phản phệ huyết khế của bản tôn? Ngươi rất hợp khẩu vị của ta!',
    },
    {
      bossName: 'Thất Đại Chính Phái Minh Chủ • Tiêu Chính Đạo',
      petUnit: 'Thái Cổ Thanh Long',
      guUnit: 'Thanh Liên Kiếm Cổ',
      bossPortrait: '/assets/char-kiem-ton-male.jpg',
      skillName: 'Chính Khí Trấn Ma',
      ultimateName: 'CHÍNH ĐẠO ĐẠI TRẬN: Hàng Ma Phục Yêu',
      taunt: 'Nghĩa Thiên Sơn hôm nay chính là ngày tàn của ma đạo ngươi!',
    },
    {
      bossName: 'Chân Dương Tiên Tôn • Cự Dương Bản Tôn',
      petUnit: 'Thần Thú Kỳ Lân',
      guUnit: 'Toàn Lực Dĩ Phó Cổ',
      bossPortrait: '/assets/boss-thien-dinh-tien.jpg',
      skillName: 'Chân Dương Thần Uy',
      ultimateName: 'TIÊN TÔN: Cự Dương Phá Ma Quyền',
      taunt: 'Cả lõi Chân Dương Lâu mà ngươi cũng dám luyện hóa? Cuồng vọng!',
    },
    {
      bossName: 'Cửu U Ma Quân • Huyết Ma Tử',
      petUnit: 'Bất Tử Niết Bàn Phượng',
      guUnit: 'Hồng Liên Huyết Lệ Cổ',
      bossPortrait: '/assets/boss-ma-tu.jpg',
      skillName: 'Huyết Hải Thôn Phệ',
      ultimateName: 'MA TÔN: Cửu U Huyết Kiếp',
      taunt: 'Một núi không thể có hai Ma Tôn! Giao toàn bộ ma nguyên của ngươi ra đây!',
    },
    {
      bossName: 'Cửu Thiên Tiên Đế • Thiên Đình Chí Tôn',
      petUnit: 'Thái Cổ Tổ Long',
      guUnit: 'Vĩnh Hằng Luân Hồi Cổ',
      bossPortrait: '/assets/boss-thien-dinh-tien.jpg',
      skillName: 'Thiên Đế Pháp Chỉ',
      ultimateName: 'THIÊN ĐÌNH CHÍ TÔN: Cửu Thiên Diệt Ma Kiếp',
      taunt: 'Kẻ phàm phu dám đạp nát Túc Mệnh, đồ sát Cửu Thiên? Bản Đế sẽ nghiền nát thần hồn ngươi!',
    },
  ],
};

function buildBranchBoss(
  stageNumber: number,
  path: StoryPath | null,
  playerFaction: Faction
): StoryBoss {
  const coord = getStageChapterCoord(stageNumber);
  const ch = coord.globalStage;
  const localStage = coord.stageInChapter;
  const stat = BOSS_STAT_CURVE[ch - 1];
  const enemyFaction: Faction = ch % 2 === 0 ? 'CoSu' : 'NguThu';

  if (localStage === 1) {
    if (coord.chapterNum === 2) {
      return {
        stageNumber: ch,
        bossName: 'Trung Châu Chấp Pháp Sứ • Lục Thanh Phong',
        bossRealm: stat.realm,
        unitName: enemyFaction === 'NguThu' ? 'Thái Cổ Thanh Long' : 'Thanh Liên Kiếm Cổ',
        bossPortrait: '/assets/char-kiem-ton-male.jpg',
        faction: enemyFaction,
        recommendedCp: stat.cp,
        maxHp: stat.hp,
        atk: stat.atk,
        def: stat.def,
        skillName: 'Trung Châu Kiếm Trận',
        ultimateName: 'CỔ TIÊN PHÁP CHỈ: Thanh Vân Trảm',
        taunt: 'Bước vào Ngũ Vực Cổ Tiên giới mà chưa đủ bản lĩnh? Hãy tiếp chiêu của ta trước!',
      };
    }
    if (coord.chapterNum === 3) {
      return {
        stageNumber: ch,
        bossName: 'Thiên Đình Thủ Môn Thần Tướng • Huyền Minh Kim Tiên',
        bossRealm: stat.realm,
        unitName: enemyFaction === 'NguThu' ? 'Hỗn Độn Bạch Trạch' : 'Túc Mệnh Tiên Cổ',
        bossPortrait: '/assets/boss-thien-dinh-tien.jpg',
        faction: enemyFaction,
        recommendedCp: stat.cp,
        maxHp: stat.hp,
        atk: stat.atk,
        def: stat.def,
        skillName: 'Nam Thiên Thần Quang',
        ultimateName: 'CHÍ TÔN CẤM TRẬN: Cửu Thiên Trấn Ngục',
        taunt: 'Kẻ phàm trần dám đặt chân lên Nam Thiên Môn? Bước qua thần trận của ta đã!',
      };
    }
    return {
      stageNumber: ch,
      bossName: 'Ngoại Môn Ác Bá • Vương Hổ',
      bossRealm: stat.realm,
      unitName: enemyFaction === 'NguThu' ? 'Thiết Giáp Sơn Hùng' : 'Thiết Bì Cổ',
      faction: enemyFaction,
      recommendedCp: stat.cp,
      maxHp: stat.hp,
      atk: stat.atk,
      def: stat.def,
      skillName: 'Nham Thạch Trọng Kích',
      ultimateName: 'Bạo Hùng Phá Sơn',
      taunt: 'Kẻ tư chất bình phàm như ngươi cũng đòi tranh tài nguyên ngoại môn với ta sao?',
    };
  }

  const activePath: StoryPath = path || 'chinh';
  const flavor = BRANCH_BOSS_TABLE[activePath][localStage - 2];
  const unitName = enemyFaction === 'NguThu' ? flavor.petUnit : flavor.guUnit;
  const _unusedPlayerFaction = playerFaction;
  void _unusedPlayerFaction;

  const bossPrefix =
    coord.chapterNum === 2
      ? '[Cổ Tiên Giới] '
      : coord.chapterNum === 3
      ? '[Cửu Thiên Đế Vực] '
      : '';

  const bossPortrait =
    flavor.bossPortrait ||
    (coord.chapterNum >= 2
      ? activePath === 'ma'
        ? '/assets/boss-ma-tu.jpg'
        : activePath === 'ky'
        ? '/assets/char-cosu.jpg'
        : '/assets/char-nguthu.jpg'
      : undefined);

  return {
    stageNumber: ch,
    bossName: `${bossPrefix}${flavor.bossName}`,
    bossRealm: stat.realm,
    unitName,
    bossPortrait,
    faction: enemyFaction,
    recommendedCp: stat.cp,
    maxHp: stat.hp,
    atk: stat.atk,
    def: stat.def,
    skillName: flavor.skillName,
    ultimateName: flavor.ultimateName,
    taunt: flavor.taunt,
  };
}

function estimatePlayerCp(profile: PlayerProfile): number {
  const isNguThu = profile.faction === 'NguThu';
  return (
    850 +
    (isNguThu
      ? (profile.active_pets || []).reduce(
          (s, p) => s + Math.floor(p.hp / 2 + p.atk * 3 + p.def * 2 + p.spd * 2),
          0
        )
      : (profile.active_gus || []).reduce(
          (s, g) => s + Math.floor(g.hp_bonus / 2 + g.atk_bonus * 3 + g.def_bonus * 2 + g.chuyen * 50),
          0
        )) +
    (profile.current_streak_days || 0) * 20
  );
}

function buildPreBattleDialogue(
  profile: PlayerProfile,
  boss: StoryBoss,
  stageTitle: string,
  activePath: StoryPath | null,
  leadUnit: string,
  playerCp: number
): DialogueLine[] {
  const name = profile.username;
  const isNguThu = profile.faction === 'NguThu';
  const shortTitle = stageTitle.split(':')[0];
  const powerComment =
    playerCp >= boss.recommendedCp * 1.15
      ? `Uy áp ${playerCp.toLocaleString()} CP của ngươi tuy mạnh, nhưng ta đã trấn giữ [${shortTitle}] trăm năm, há dễ khuất phục!`
      : playerCp >= boss.recommendedCp
      ? `Chiến lực ${playerCp.toLocaleString()} CP khá lắm! Xem ngươi và [${leadUnit}] chịu được mấy chiêu của ta!`
      : `Mới đạt ${playerCp.toLocaleString()} CP (khuyến nghị ${boss.recommendedCp.toLocaleString()} CP) mà đã dám khiêu chiến bản tọa sao?`;

  const playerLine =
    activePath === 'ma'
      ? `Thiên địa bất nhân, ta tự làm chủ! Hôm nay ta và [${leadUnit}] sẽ đạp bằng [${shortTitle}] làm bàn đạp xưng bá Ma Đạo!`
      : activePath === 'ky'
      ? `Mọi thế lực đều là quân cờ trong đại cục. [${leadUnit}] xuất trận — phá vỡ [${shortTitle}] thu lấy thiên cơ!`
      : activePath === 'chinh'
      ? `Đạo tâm như thiết, bế quan trăm phiên chẳng phụ sở học! [${leadUnit}], cùng ta dẹp yên [${shortTitle}]!`
      : isNguThu
      ? `Ta đã trải qua bao phiên bế quan rèn luyện! Hôm nay cùng [${leadUnit}] vượt ải [${shortTitle}] để định đoạt ngã rẽ Tam Đạo!`
      : `Kẻ mạnh nắm chân nguyên! Hôm nay cùng [${leadUnit}] phá [${shortTitle}] mở ra con đường tu đạo của riêng ta!`;

  return [
    { speaker: 'boss', name: boss.bossName, text: boss.taunt },
    { speaker: 'player', name, text: playerLine },
    { speaker: 'boss', name: boss.bossName, text: `${powerComment} Tiếp chiêu [${boss.skillName}] đi!` },
  ];
}

interface BranchChapterScript {
  title: string;
  narrative: (name: string, leadUnit: string, aptName: string) => string;
  choices: [
    { label: string; outcome: (name: string) => string },
    { label: string; outcome: (name: string) => string },
    { label: string; outcome: (name: string) => string }
  ];
}

const BRANCH_SCRIPTS: Record<StoryPath, BranchChapterScript[]> = {
  // 9 chương nhánh CHÍNH ĐẠO (Chương 2 -> Chương 10)
  chinh: [
    {
      title: 'Chương 2: Thanh Tâm Cổ Động & Dư Âm Tâm Ma',
      narrative: (n, lead) =>
        `Sau khi lập thệ đi theo **Chính Đạo**, ${n} cùng [${lead}] tiến vào Thanh Tâm Cổ Động để ổn định đạo cơ. Nơi đây ẩn chứa truyền thừa cổ nhân nhưng bị tàn niệm Tâm Ma bao phủ hòng lung lạc ý chí tu hành.`,
      choices: [
        { label: '🧘 Vận Thanh Tâm Quyết • Tẩy Tủy Kinh Mạch', outcome: (n) => `${n} vận Thanh Tâm Quyết thanh lọc toàn thân, căn cơ Chính Đạo vững chắc hơn gấp bội.` },
        { label: '✨ Cảm Ứng Cổ Bia • Chiêu Hồn Kỳ Duyên', outcome: (n) => `${n} đọc hiểu cổ văn trên bia đá, nhận được truyền thừa bí mật của vị tiên hiền tọa hóa.` },
        { label: '💎 Phong Ấn Ma Khí • Thu Thập Linh Khoáng', outcome: (n) => `${n} dùng trận pháp phong ấn tàn niệm và khai thác trọn vẹn mỏ đá tinh thuần trong động.` },
      ],
    },
    {
      title: 'Chương 3: Giải Vây Thương Đoàn Giữa Hắc Phong Cốc',
      narrative: (n, lead) =>
        `Trên đường lịch luyện xuống núi, ${n} phát hiện một thương đoàn đang bị sơn tặc Hắc Phong Cốc bao vây. [${lead}] gầm vang cảnh báo, đây là cơ hội khẳng định uy danh Chính Đạo khắp vùng.`,
      choices: [
        { label: '🛡️ Bảo Vệ Bách Tính • Hấp Thu Chính Khí', outcome: (n) => `Ân đức lan tỏa, ${n} được trưởng lão thương đoàn truyền thụ tâm pháp tụ linh thượng thừa.` },
        { label: '🎟️ Nhận Lệnh Bài Thương Hội • Kết Thiện Duyên', outcome: (n) => `Thương hội dâng tặng Kim Bài Chí Tôn và nhiều vé triệu hồi quý hiếm cho ${n}.` },
        { label: '💰 Giải Tán Sơn Tặc • Thu Hồi Chiến Lợi Phẩm', outcome: (n) => `${n} thu hồi kho hàng bị cướp, được thương hội hậu tạ ngân khố Linh/Nguyên Thạch dồi dào.` },
      ],
    },
    {
      title: 'Chương 4: Đấu Giá Hội Thiên Bảo & Âm Mưu Hắc Sát',
      narrative: (n) =>
        `Tại đại hội đấu giá Thiên Bảo Thành, một mảnh ngọc tỷ Thiên Mệnh xuất hiện. ${n} điều tra ra Hắc Sát Trưởng Lão định đồ sát toàn thành sau buổi đấu giá để cướp bảo vật.`,
      choices: [
        { label: '⚔️ Phá Tan Mai Phục • Được Thiên Môn Trọng Thưởng', outcome: (n) => `Thiên Môn Chính Tông sắc phong ${n} làm Chấp Pháp Sứ, ban thưởng linh dịch tẩy tủy.` },
        { label: '🔮 Truy Tìm Kẻ Chủ Mưu • Khai Mở Mật Tàng', outcome: (n) => `${n} lần theo dấu vết bắt gọn dư đảng và tìm ra mật thất giấu bảo vật triệu hồi.` },
        { label: '🏛️ Đấu Giá Công Bằng • Thu Lợi Thương Phẩm', outcome: (n) => `Nhờ uy tín tại Thiên Bảo Thành, ${n} thu về nguồn thạch khổng lồ với giá ưu đãi.` },
      ],
    },
    {
      title: 'Chương 5: Tam Vương Truyền Thừa & Biển Lửa Chính Khí',
      narrative: (n, lead) =>
        `Ba cột hỏa diễm Tam Vương phóng lên tận mây xanh! Các thế lực Ma Đạo định phá trận cướp sạch bí bảo, buộc ${n} và [${lead}] phải đứng ra bảo vệ cánh cửa Chính Khí.`,
      choices: [
        { label: '🔥 Tôi Luyện Đạo Tâm Giữa Biển Lửa Tam Vương', outcome: (n) => `${n} chịu đựng liệt hỏa suốt ba canh giờ, thần hồn tinh thuần đột phá vượt bậc!` },
        { label: '🌟 Giải Cứu Đồng Đạo • Nhận Ấn Ký Thánh Thú/Cổ Tôn', outcome: (n) => `Đồng đạo chính phái hợp lực trao tặng ${n} cơ duyên triệu hồi quý hiếm.` },
        { label: '💎 Trấn Giữ Linh Tuyền • Tiếp Nhận Tinh Hoa Truyền Thừa', outcome: (n) => `Mạch linh thạch ngàn năm dưới đáy tháp mở ra ban tặng tài nguyên cho ${n}.` },
      ],
    },
    {
      title: 'Chương 6: Đại Hội Nghĩa Thiên Sơn — Liên Minh Diệt Ma',
      narrative: (n) =>
        `Nghĩa Thiên Sơn nổ ra trận huyết chiến giữa Chính và Ma để tranh đoạt Tiên Cổ Ốc. Là trụ cột thế hệ trẻ Chính Đạo, quyết định của ${n} sẽ xoay chuyển cục diện chiến trường.`,
      choices: [
        { label: '🛡️ Dẫn Đầu Tiên Phong • Phá Vỡ Sát Trận Ma Đạo', outcome: (n) => `${n} xông pha phá hủy ba mắt trận chủ lực, công đức và tu vi tăng vọt!` },
        { label: '🦅 Đột Kích Hậu Phương • Giải Cứu Tù Binh Chính Phái', outcome: (n) => `Các cao thủ được cứu đã dâng tặng toàn bộ vé bảo khố tri ân ${n}.` },
        { label: '⚖️ Phân Chia Chiến Lợi Phẩm • Củng Cố Quân Lương', outcome: (n) => `Liên minh chính đạo phân bổ kho tài nguyên lớn cho đội hình của ${n}.` },
      ],
    },
    {
      title: 'Chương 7: Bạch Cốt Sơn Tịnh Hóa & Hàn Băng Tuyệt Địa',
      narrative: (n, lead) =>
        `Bạch Cốt Ma Quân dùng oán khí ngàn năm đóng băng cả một phương thiên địa. ${n} cùng [${lead}] tiến sâu vào lõi hàn băng để giải thoát hàng vạn sinh linh bị giam cầm.`,
      choices: [
        { label: '❄️ Siêu Độ Vong Hồn • Lĩnh Ngộ Đạo Tâm Bất Động', outcome: (n) => `Ánh kim quang tan chảy oán khí, hồi đáp cho ${n} nguồn Tu Vi và linh dịch cực đại.` },
        { label: '✨ Khai Ấn Băng Ngọc • Tầm Bảo Thượng Cổ', outcome: (n) => `Dưới lớp băng ngọc hiện ra thánh vật triệu hồi từ thời Thái Cổ dành cho ${n}.` },
        { label: '💎 Thanh Tẩy Hầm Mỏ Hàn Thiết • Thu Thập Tinh Thạch', outcome: (n) => `Hàng loạt khoáng mạch tinh khiết được giải phong và nhập vào túi đồ của ${n}.` },
      ],
    },
    {
      title: 'Chương 8: Bát Thập Bát Giác Chân Dương Thánh Tháp',
      narrative: (n) =>
        `Tòa bảo tháp 88 tầng hoàng kim giáng xuống Bắc Nguyên. ${n} bước lên tầng 88 quang minh chính đại đối mặt Khí Linh để chứng minh tư cách kế thừa Thánh Đạo.`,
      choices: [
        { label: '🌟 Chính Diện Vượt Ải Tầng 88 • Tiếp Nhận Thánh Quang', outcome: (n) => `Khí Linh bái phục đạo tâm của ${n}, khai mở thánh tuyền tẩy tủy toàn diện!` },
        { label: '🔮 Giải Mã Bảo Điện Tầng Ẩn • Nhận Vé Triệu Hồi Cổ', outcome: (n) => `${n} mở khóa bảo điện tầng 89 ẩn giấu, thu về nhiều cơ duyên hiếm có.` },
        { label: '👑 Tiếp Quản Kho Hoàng Kim Tháp Cổ', outcome: (n) => `Kho báu trăm vạn năm của Chân Dương Lâu mở cửa cung cấp lượng thạch khổng lồ cho ${n}.` },
      ],
    },
    {
      title: 'Chương 9: Vạn Kiếm Quy Tông — Chứng Ngộ Kiếm Tâm',
      narrative: (n, lead) =>
        `Trước thềm đại chiến cuối cùng, ${n} và [${lead}] bước vào Vạn Kiếm Trũng bái kiến Cổ Kiếm Tiên. Hàng vạn thanh tiên kiếm đồng thanh ngân vang chờ đợi một vị Chính Đạo Chí Tôn mới.`,
      choices: [
        { label: '⚡ Lĩnh Ngộ Kiếm Tâm • Chuẩn Bị Đối Đầu Ma Tổ', outcome: (n) => `Kiếm ý xuyên mây, toàn đội ${n} bước vào trạng thái đỉnh phong trước giờ G!` },
        { label: '🐉 Triệu Hoán Kiếm Linh Hộ Mệnh • Gia Tăng Cơ Duyên', outcome: (n) => `Cổ Kiếm Tiên trao tặng ${n} ấn ký triệu hồi trấn áp ma khí!` },
        { label: '💎 Thu Thập Kiếm Tinh Ngàn Năm • Cường Hóa Trang Bị', outcome: (n) => `Kho kiếm tinh rực sáng bồi bổ vô số tài nguyên giúp ${n} chuẩn bị cho trận quyết chiến Chương 10.` },
      ],
    },
    {
      title: 'Chương 10 (BOSS CUỐI): Quyết Chiến Huyết Hải Tru Ma Điện',
      narrative: (n, lead, apt) =>
        `Cửu Thiên rung chuyển! Huyết Hải Ma Tổ đã khởi động đại trận luyện hóa Ngũ Vực. Mang trong mình tư chất ${apt}, ${n} cùng [${lead}] dẫn đầu liên minh Chính Đạo bước vào Huyết Hải Tru Ma Điện — đây là trận chiến cuối cùng định đoạt vận mệnh vạn giới!`,
      choices: [
        { label: '🌟 Hy Sinh Chân Nguyên Kích Hoạt Cửu Thiên Tru Ma Trận', outcome: (n) => `Kim quang phủ khắp Ngũ Vực! Huyết Hải Ma Tổ bị tiêu diệt hoàn toàn, ${n} chứng đạo VÔ THƯỢNG ĐẠO TÔN!` },
        { label: '☯️ Dung Hợp Chính Khí Thiên Địa • Khôi Phục Vạn Linh', outcome: (n) => `Thiên địa hồi sinh dưới ánh sáng Chính Đạo, ${n} mở ra kỷ nguyên thái bình vĩnh cửu!` },
        { label: '👑 Bạch Nhật Phi Thăng • Lập Thiên Môn Vĩnh Cửu', outcome: (n) => `Tiên môn rộng mở, rồng phượng đón chào, ${n} phi thăng thành Vô Thượng Đạo Tôn lưu danh vạn cổ!` },
      ],
    },
  ],

  // 9 chương nhánh KỲ ĐẠO (Chương 2 -> Chương 10)
  ky: [
    {
      title: 'Chương 2: Mê Vụ Cổ Động & Cờ Tàn Bát Quái',
      narrative: (n, lead) =>
        `Rẽ bước vào **Kỳ Đạo**, ${n} không tranh hơn thua trực diện mà âm thầm giải mã bàn cờ Bát Quái tại Mê Vụ Cổ Động, dẫn [${lead}] tiến thẳng vào lối tắt tránh mọi bẫy rập.`,
      choices: [
        { label: '☯️ Giải Thích Cổ Đồ • Ngộ Ra Âm Dương Luân Chuyển', outcome: (n) => `${n} lĩnh ngộ bí thuật điều hòa khí tức, căn cơ Kỳ Đạo tinh tiến vượt bậc.` },
        { label: '🧭 Kích Hoạt Mật Đạo • Tìm Thấy Vé Cổ Thất Truyền', outcome: (n) => `Mật thất phía sau cơ quan mở ra giúp ${n} thu về đầy ắp vé triệu hồi và cơ duyên ẩn giấu.` },
        { label: '💰 Đánh Tráo Lõi Khoáng • Vơ Vét Không Dấu Vết', outcome: (n) => `${n} khéo léo thế chỗ lõi cơ quan và rút lui êm thấm cùng đầy ắp linh thạch.` },
      ],
    },
    {
      title: 'Chương 3: Đấu Trí Ảnh Tông Giữa Hắc Phong Cốc',
      narrative: (n) =>
        `Chính Ma hai phe đang giằng co ở Hắc Phong Cốc, còn Ảnh Tông định nhân lúc hỗn loạn cuỗm xe bảo vật. ${n} đã bày sẵn Ảo Trận chờ cả hai bên tự chui đầu vào lưới.`,
      choices: [
        { label: '🎭 Tung Tin Giả Dụ Địch • Thảnh Thơi Ngộ Đạo', outcome: (n) => `Kẻ địch tự chém giết lẫn nhau trong sương mù, giúp ${n} rảnh tay bế quan tăng mạnh Tu Vi.` },
        { label: '🔮 Thu Phục Tình Báo Ảnh Tông • Mở Mạng Lưới Cơ Duyên', outcome: (n) => `Tàn dư Ảnh Tông phải cống nạp toàn bộ mật đồ kho báu cho ${n}.` },
        { label: '💎 Cầm Nhầm Xe Hàng Cả Hai Phe Giữa Đêm Tối', outcome: (n) => `Không tốn một giọt máu, ${n} thu gọn toàn bộ ngân khố của hai thế lực!` },
      ],
    },
    {
      title: 'Chương 4: Ván Cờ Ngầm Dưới Lòng Vạn Bảo Thành',
      narrative: (n, lead) =>
        `Tại Đấu Giá Hội Vạn Bảo Thành, ${n} phát hiện món bảo vật thật sự không nằm trên sàn đấu giá mà bị giấu dưới hầm ngầm. [${lead}] mở đường tiến vào cuộc đấu trí với Kim Diện Nhân.`,
      choices: [
        { label: '📜 Dùng Huyền Học Đọc Tâm • Đổi Lấy Bí Tịch Tẩy Tủy', outcome: (n) => `${n} nắm thóp thương hội lớn nhất thành, đổi được nhiều bình Tẩy Tủy Linh Dịch thượng hạng.` },
        { label: '🎟️ Đấu Thầu Bí Mật • Gom Sạch Bảo Vật Triệu Hồi', outcome: (n) => `Với nước cờ xuất quỷ nhập thần, ${n} thâu tóm toàn bộ hộp bảo vật hiếm.` },
        { label: '💰 Lập Sòng Cược Nhân Quả • Kiếm Bộn Linh Thạch', outcome: (n) => `Các đại gia tộc đều trở thành quân cờ góp vốn làm giàu cho ${n}.` },
      ],
    },
    {
      title: 'Chương 5: Tam Vương Tứ Môn — Cánh Cửa Thứ Tư Ẩn Giấu',
      narrative: (n) =>
        `Khi thiên hạ đổ xô vào ba cửa Sinh – Tử – Hỏa của Tam Vương Truyền Thừa, chỉ có ${n} phát hiện cổ văn trên vách đá chỉ tới cánh cửa thứ tư chứa cơ mật tối cao.`,
      choices: [
        { label: '☯️ Hấp Thu Linh Tuyền Cân Bằng Chính Ma', outcome: (n) => `${n} dung hợp cả hai luồng khí cực đoan thành nguồn Tu Vi thuần túy chưa từng có.` },
        { label: '🌟 Khai Phá Di Chỉ Thứ Tư • Đoạt Ấn Ký Kỳ Môn', outcome: (n) => `Kho tàng triệu hồi bị lãng quên ngàn năm hoàn toàn thuộc về ${n}.` },
        { label: '💎 Lấy Hết Tinh Hoa Trước Khi Truyền Thừa Đóng Lại', outcome: (n) => `Trước khi Tam Vương Điện sụp đổ, ${n} chuyển sạch bảo vật vào Không Khiếu/Động Phủ.` },
      ],
    },
    {
      title: 'Chương 6: Huyền Băng Mật Khố & Khế Ước Song Phương',
      narrative: (n, lead) =>
        `Dưới lòng băng ngọc Bạch Cốt Sơn, ${n} và [${lead}] không chọn tiêu diệt hay khuất phục tàn hồn mà lập ra một giao kèo đôi bên cùng có lợi để mở ra Huyền Băng Mật Khố.`,
      choices: [
        { label: '❄️ Trao Đổi Ký Ức Cổ Thần • Bồi Bổ Tu Vi', outcome: (n) => `${n} có được tri thức luyện đạo ngàn năm của bậc cổ nhân.` },
        { label: '🔮 Đàm Phán Lấy Cổ Ấn Triệu Hồi Bí Truyền', outcome: (n) => `Bằng mưu trí tuyệt luân, ${n} đoạt được ấn ký triệu hồi cao cấp nhất mật khố.` },
        { label: '💎 Chia Đôi Bảo Kho • Nhận Phần Giá Trị Nhất', outcome: (n) => `${n} cùng đội hình rời mật khố với rương thạch nặng trĩu.` },
      ],
    },
    {
      title: 'Chương 7: Nghĩa Thiên Kỳ Cục — Điều Khiển Hai Phe',
      narrative: (n) =>
        `Tại đại chiến Nghĩa Thiên Sơn, Chính – Ma sát phạt nhau kịch liệt còn ${n} ngồi trên đỉnh núi cầm kỳ tử điều phối toàn bộ thế trận để giành lõi Tiên Cổ Ốc.`,
      choices: [
        { label: '☯️ Mượn Lôi Kiếp Chiến Trường Rèn Thần Thức', outcome: (n) => `Sát khí và chính khí va chạm tạo thành lò luyện hoàn hảo cho thần thức ${n}.` },
        { label: '🦅 Thu Hồi Các Bảo Vật Rơi Vãi Khắp Chiến Trường', outcome: (n) => `${n} không cần giao tranh trực diện vẫn gom đủ cơ duyên hiếm nhất.` },
        { label: '💰 Bán Tin Tình Báo Cho Cả Hai Phe Chính - Ma', outcome: (n) => `Chiến tranh kết thúc cũng là lúc ${n} trở thành phú hào giàu nhất Ngũ Vực!` },
      ],
    },
    {
      title: 'Chương 8: Chân Dương Lâu — Phá Giải Mắt Trận Tầng 89',
      narrative: (n, lead) =>
        `Thay vì leo từng tầng tháp hoàng kim, ${n} và [${lead}] tìm ra khe nứt không gian dẫn thẳng tới lõi Chân Dương Lâu tầng 89 đang cất giữ bí mật Thiên Đạo.`,
      choices: [
        { label: '🔮 Nghịch Chuyển Chân Dương Mạch • Tăng Mạnh Tu Vi', outcome: (n) => `Linh khí của cả tòa tháp 88 tầng hội tụ dồn thẳng vào đan điền ${n}.` },
        { label: '🎟️ Rút Lõi Trận Pháp • Mở Khóa Cổng Triệu Hồi Cổ', outcome: (n) => `Nhiều vé quay hiếm có rơi xuống tay ${n} từ lõi tháp Chân Dương.` },
        { label: '💎 Chuyển Hóa Hoàng Kim Bích Thành Linh Khoáng', outcome: (n) => `${n} rút sạch năng lượng lõi tháp tạo thành kho thạch khổng lồ.` },
      ],
    },
    {
      title: 'Chương 9: Vô Cực Thiên Đình & Bí Mật Xuân Thu',
      narrative: (n) =>
        `Xuyên qua sương mù thời gian, ${n} chạm trán Tinh Tú Sứ của Thiên Đình. Sự tồn tại của một kẻ Kỳ Đạo không chịu trói buộc bởi số mệnh đã khiến Thiên Đạo phải đích thân can thiệp!`,
      choices: [
        { label: '⏳ Ngộ Đạo Thời Gian • Rút Ngắn Ngàn Năm Tu Luyện', outcome: (n) => `${n} phá vỡ gông cùm thời gian, sức mạnh vươn tới cảnh giới chuẩn bị đấu Túc Mệnh!` },
        { label: '☯️ Thâu Tóm Bàn Cờ Tinh Tú • Nắm Giữ Vận Mệnh', outcome: (n) => `Ánh sao rơi xuống hóa thành vô số cơ duyên bảo hộ ${n} tiến vào Chương Cuối.` },
        { label: '🩸 Tích Lũy Ma Châu & Linh Thạch Chuẩn Bị Trận Cuối', outcome: (n) => `Mọi tài nguyên tinh túy nhất đều được ${n} chuẩn bị chu toàn cho chung cục.` },
      ],
    },
    {
      title: 'Chương 10 (BOSS CUỐI): Túc Mệnh Luân Hồi Giới',
      narrative: (n, lead, apt) =>
        `Tơ đỏ Túc Mệnh giăng kín bầu trời! Thiên Đạo Chấp Pháp Giả hiện thân tại Túc Mệnh Luân Hồi Giới để xóa sổ biến số mang tên ${n}. Với tư chất ${apt} và [${lead}], ${n} lật ngửa quân cờ tối hậu nhằm siêu thoát khỏi bàn cờ Thiên Đạo!`,
      choices: [
        { label: '☯️ Lật Ngược Bàn Cờ Nhân Quả • Cắt Đứt Tơ Túc Mệnh', outcome: (n) => `Mạng nhện Túc Mệnh đứt đoạn! ${n} đứng ngoài Tam Giới, chứng đạo HỖN ĐỘN KỲ TÔN!` },
        { label: '⏳ Hợp Nhất Quá Khứ – Hiện Tại – Tương Lai', outcome: (n) => `Thời không quy phục trước mưu lược vô song, ${n} thành tựu Đạo Quả Siêu Thoát!` },
        { label: '🌌 Tạo Lập Quy Tắc Mới • Chủ Tể Vạn Tượng', outcome: (n) => `Không còn Thiên Đạo nào áp đặt nổi ${n} — kỷ nguyên Tự Do Kỳ Đạo chính thức khai mở!` },
      ],
    },
  ],

  // 9 chương nhánh MA ĐẠO (Chương 2 -> Chương 10)
  ma: [
    {
      title: 'Chương 2: Thôn Tâm Ma Động & Huyết Luyện Tu Vi',
      narrative: (n, lead) =>
        `Kể từ khi chọn **Ma Đạo**, ${n} vứt bỏ mọi trói buộc đạo đức phàm tục. Bước vào Thôn Tâm Ma Động, ngươi và [${lead}] quyết định thôn phệ thẳng tàn niệm Tâm Ma làm nhiên liệu tăng tiến tu vi!`,
      choices: [
        { label: '🔥 Luyện Hóa Ma Tâm • Tăng Tiến Tu Vi Thần Tốc', outcome: (n) => `Ma hỏa rực cháy trong kinh mạch giúp ${n} bỏ xa đồng môn cùng trang lứa!` },
        { label: '🩸 Hiến Tế Tàn Hồn • Đánh Thức Sát Chiêu Triệu Hồi', outcome: (n) => `Khế ước ma đạo mở ra giúp ${n} thu về cơ duyên triệu hồi hung thú/cổ trùng hiếm có.` },
        { label: '💀 Cướp Sạch Khí Vận Đệ Tử Khác Trong Động', outcome: (n) => `${n} vét sạch toàn bộ túi trữ vật của những kẻ bỏ mạng trong động.` },
      ],
    },
    {
      title: 'Chương 3: Huyết Kiếp Hắc Phong Cốc — Quét Sạch Hai Phe',
      narrative: (n) =>
        `Tại Hắc Phong Cốc, sơn tặc và hộ vệ thương đoàn giao chiến thảm khốc. ${n} ẩn mình chờ cả hai phe kiệt sức rồi tung sát chiêu thu hoạch toàn bộ chiến lợi phẩm.`,
      choices: [
        { label: '🩸 Hấp Thu Huyết Khí Chiến Trường • Bứt Phá Cảnh Giới', outcome: (n) => `Mùi máu tanh hóa thành lực lượng cuồng bạo đẩy ${n} tiến gần cảnh giới kế tiếp!` },
        { label: '🎟️ Đoạt Hộp Bảo Vật Thương Đoàn Cống Phẩm', outcome: (n) => `Chiếc rương mật mã của thương đoàn ẩn chứa nhiều vé triệu hồi cao cấp rơi vào tay ${n}.` },
        { label: '💰 Vét Sạch Xe Hàng Đem Bán Tại Chợ Đen', outcome: (n) => `Chỉ sau một đêm, kho tài nguyên của ${n} chất cao như núi.` },
      ],
    },
    {
      title: 'Chương 4: Vạn Bảo Huyết Sát — Đột Kích Chính Đạo Sứ',
      narrative: (n, lead) =>
        `Hành tung tàn nhẫn của ${n} khiến Chính Đạo phát lệnh truy nã toàn thành. Đối diện Chính Đạo Truy Sát Sứ, ${n} cùng [${lead}] tương kế tựu kế biến đấu giá trường thành nơi săn mồi.`,
      choices: [
        { label: '⚔️ Trảm Sứ Giả Chính Đạo • Luyện Hóa Nội Đan Địch', outcome: (n) => `Sức mạnh của Chính Đạo Sứ hóa thành bước đệm hoàn mỹ cho ${n}!` },
        { label: '🔮 Đột Nhập Kho Niêm Phong • Cướp Vé Hiếm', outcome: (n) => `${n} phá khóa kho bảo vật của thành chủ và rút đi trước khi viện binh tới.` },
        { label: '🩸 Thu Thập Huyết Tinh Ma Châu Từ Sát Khí', outcome: (n) => `Từng viên Huyết Tinh Ma Châu ngưng kết rực đỏ trong tay ${n}.` },
      ],
    },
    {
      title: 'Chương 5: Tam Vương Luyện Hồn — Độc Chiếm Truyền Thừa',
      narrative: (n) =>
        `Liên minh các tông môn hợp sức định vây giết ${n} trước thềm Tam Vương Truyền Thừa. Ngươi cười lạnh: "Hôm nay tất cả các ngươi đều là dưỡng liệu cho bản tọa luyện cổ/thú!"`,
      choices: [
        { label: '💀 Phá Hủy Lối Thoát • Nuốt Trọn Hỏa Linh Tam Vương', outcome: (n) => `Toàn bộ tinh hoa Tam Vương Truyền Thừa quy về một mình ${n}!` },
        { label: '🔥 Luyện Chế Hỏa Ấn Triệu Hồi Cổ Ma', outcome: (n) => `Từ trong biển lửa, những tấm vé triệu hồi hắc ám hiện ra đáp lời triệu gọi của ${n}.` },
        { label: '💎 Tịch Thu Toàn Bộ Túi Trữ Vật Liên Minh', outcome: (n) => `Không một ai sống sót mang bảo vật ra ngoài — tất cả thuộc về ${n}.` },
      ],
    },
    {
      title: 'Chương 6: Bạch Cốt Huyết Đàn — Phản Phệ Cổ Ma',
      narrative: (n, lead) =>
        `Tàn hồn Bạch Cốt Cổ Tôn định đoạt xá thân xác ${n}, nào ngờ lại gặp phải kẻ còn tàn nhẫn hơn cả mình! ${n} cùng [${lead}] lập tức đảo ngược tế đàn hòng thôn phệ chính Cổ Tôn!`,
      choices: [
        { label: '🩸 Đoạt Sạch Ký Ức Cổ Tôn • Thức Tỉnh Huyết Mạch', outcome: (n) => `Bí thuật ma đạo thất truyền ngàn năm hòa nhập hoàn toàn vào ${n}.` },
        { label: '☠️ Lấy Cốt Tủy Cổ Tôn Rèn Thành Bảo Vật', outcome: (n) => `Năng lượng cổ ma hóa thành vé triệu hồi thượng cổ cực hiếm trong tay ${n}.` },
        { label: '💰 Đánh Sập Tế Đàn • Thu Gom Huyết Châu & Khoáng Thạch', outcome: (n) => `Cả kho báu Bạch Cốt Sơn Động sụp mở mang về cho ${n} nguồn tài nguyên khổng lồ.` },
      ],
    },
    {
      title: 'Chương 7: Nghĩa Thiên Đồ Thành — Độc Bá Tiên Cổ Ốc',
      narrative: (n) =>
        `Bảy đại Chính Phái bao vây Nghĩa Thiên Sơn quyết tiêu diệt ${n}. Thay vì trốn chạy, ngươi kích hoạt Ma Trận huyết tế thiêu rụi cả ngọn núi để cướp lõi Tiên Cổ Ốc.`,
      choices: [
        { label: '🔥 Hấp Thu Lực Lượng Thất Đại Minh Chủ', outcome: (n) => `Trận chiến kinh thiên động địa đưa Tu Vi của ${n} vút lên tầm cao mới!` },
        { label: '🦅 Cướp Lõi Tiên Cổ Ốc • Mở Kho Triệu Hồi', outcome: (n) => `Bên trong lõi Tiên Cổ Ốc cất giấu bí bảo triệu hồi giúp ${n} khuếch trương thế lực.` },
        { label: '🩸 Tích Tụ Huyết Hải Chi Lực & Tài Nguyên', outcome: (n) => `Danh hiệu Ma Đầu Đệ Nhất Ngũ Vực chấn động thiên hạ thuộc về ${n}!` },
      ],
    },
    {
      title: 'Chương 8: Phá Chân Dương Lâu — Thôn Phệ Ý Chí Tiên Tôn',
      narrative: (n, lead) =>
        `Tháp hoàng kim 88 tầng Chân Dương Lâu giam giữ ý chí tàn lưu của Tiên Tôn. ${n} dẫn [${lead}] xông thẳng lên đỉnh tháp không phải để cầu ban thưởng, mà để tháo dỡ cả tòa tiên tháp!`,
      choices: [
        { label: '⚡ Luyện Hóa Chân Dương Thánh Quang Thành Ma Hỏa', outcome: (n) => `Dương khí cực thịnh bị ${n} nghịch chuyển thành Hắc Dương Ma Diễm bất diệt!` },
        { label: '🎟️ Đập Vỡ Phong Ấn Bảo Khố Tầng 88', outcome: (n) => `Hàng loạt bảo vật triệu hồi cổ xưa bị ${n} tước đoạt sạch sẽ.` },
        { label: '💎 Tháo Dỡ Hoàng Kim Chi Trụ • Thu Thập Cự Lượng Thạch', outcome: (n) => `Toàn bộ tòa tháp hoàng kim hóa thành núi tài nguyên phục vụ ${n} cho trận công kích Thiên Đình!` },
      ],
    },
    {
      title: 'Chương 9: Cửu U Ma Điện — Thống Nhất Ma Đạo Chư Vực',
      narrative: (n) =>
        `Để đối đầu với Thiên Đình, ${n} tiến vào Cửu U Ma Điện khuất phục Huyết Ma Tử, hợp nhất toàn bộ Ma Đạo Ngũ Vực dưới trướng một vị Ma Hoàng duy nhất!`,
      choices: [
        { label: '👑 Đăng Cơ Ma Hoàng • Hấp Thu Cửu U Ma Nguyên', outcome: (n) => `Vạn ma quỳ lạy! Sức mạnh của ${n} đạt tới đỉnh phong sẵn sàng nghịch thiên phạt Đế!` },
        { label: '🩸 Mở Ma Uyên Triệu Hoán Thần Ma Cổ Thú/Cổ Trùng', outcome: (n) => `Cửa Ma Uyên rộng mở ban tặng cho ${n} những cơ duyên triệu hồi tối thượng.` },
        { label: '💎 Tiếp Quản Quốc Khố Cửu U Ma Điện', outcome: (n) => `Mọi huyết châu, linh thạch tích trữ ngàn năm của Ma Điện đều thuộc về ${n}.` },
      ],
    },
    {
      title: 'Chương 10 (BOSS CUỐI): Cửu Thiên Phá Đế Cung',
      narrative: (n, lead, apt) =>
        `Cổng Nam Thiên Môn đổ sập dưới gót chân ${n}! Với tư chất ${apt} cùng [${lead}] dũng mãnh bên cạnh, ngươi xông thẳng vào Đế Cung đối mặt Cửu Thiên Tiên Đế! Hôm nay, kẻ thắng sẽ đạp vỡ Thiên Đạo để trở thành Vĩnh Sinh Ma Tôn!`,
      choices: [
        { label: '🩸 Luyện Hóa Thiên Đế • Đạp Vỡ Ngai Vàng Cửu Thiên', outcome: (n) => `Cửu Thiên Tiên Đế ngã xuống! ${n} luyện hóa toàn bộ Thiên Đạo thành tựu VĨNH SINH MA TÔN!` },
        { label: '🔥 Thiêu Rụi Số Mệnh • Lập Trật Tự Kẻ Mạnh Độc Tôn', outcome: (n) => `Thiên Đình tan thành tro bụi, vạn giới run rẩy trước ma uy bất diệt của ${n}!` },
        { label: '👑 Vĩnh Sinh Bất Diệt • Luyện Thiên Đại Đạo Viên Mãn', outcome: (n) => `Vượt thoát sinh tử luân hồi, ${n} khắc tên VĨNH SINH MA TÔN lên đỉnh vĩnh hằng!` },
      ],
    },
  ],
};

function tuneBranchChoices(
  scripts: [
    { label: string; outcome: (name: string) => string },
    { label: string; outcome: (name: string) => string },
    { label: string; outcome: (name: string) => string }
  ],
  path: StoryPath,
  ch: number,
  name: string
): StoryChoice[] {
  const isFinal = ch === TOTAL_STORY_CHAPTERS;
  const baseExp = isFinal ? 460 : 75 + ch * 32;
  const baseStones = isFinal ? 450 : 70 + ch * 35;

  const focusConfigs: Array<{
    id: string;
    extraTag: string;
    expMult: number;
    stoneMult: number;
    tickets: number;
    tayTuy: number;
    huyetChau: number;
    daoDelta: number;
    maDelta: number;
    duyenDelta: number;
  }> = [
    // Hướng 1: Chuyên Tu Vi & Tẩy Tủy
    {
      id: `${path}-tuvi`,
      extraTag: isFinal ? 'Chuyên Chung Cực Tu Vi & Cải Mệnh' : 'Chuyên Tu Vi & Tẩy Tủy',
      expMult: 1.4,
      stoneMult: 0.9,
      tickets: isFinal ? 2 : 1,
      tayTuy: isFinal ? 3 : ch >= 5 ? 2 : 1,
      huyetChau: path === 'ma' ? 1 : 0,
      daoDelta: path === 'chinh' ? 18 : path === 'ky' ? 6 : 0,
      maDelta: path === 'ma' ? 18 : 0,
      duyenDelta: path === 'ky' ? 10 : 6,
    },
    // Hướng 2: Chuyên Cơ Duyên & Vé Quay
    {
      id: `${path}-coduyen`,
      extraTag: isFinal ? 'Chuyên Cơ Duyên & Triệu Hồi Tối Thượng' : 'Chuyên Cơ Duyên & Vé Quay',
      expMult: 1.0,
      stoneMult: 1.0,
      tickets: isFinal ? 3 : ch >= 6 ? 2 : 1,
      tayTuy: 1,
      huyetChau: path === 'ma' ? 1 : 0,
      daoDelta: path === 'chinh' ? 12 : path === 'ky' ? 8 : 0,
      maDelta: path === 'ma' ? 14 : 0,
      duyenDelta: path === 'ky' ? 20 : 14,
    },
    // Hướng 3: Chuyên Tài Nguyên (Thạch & Huyết Châu)
    {
      id: `${path}-tainguyen`,
      extraTag: isFinal ? 'Chuyên Kho Báu Tối Thượng' : 'Chuyên Tài Nguyên & Đan Dược',
      expMult: 0.95,
      stoneMult: 1.5,
      tickets: isFinal ? 2 : 0,
      tayTuy: path === 'chinh' ? 1 : 0,
      huyetChau: isFinal ? 3 : ch >= 5 ? 2 : 1,
      daoDelta: path === 'chinh' ? 12 : path === 'ky' ? 6 : 0,
      maDelta: path === 'ma' ? 22 : path === 'ky' ? 4 : 0,
      duyenDelta: 8,
    },
  ];

  const pathTag = STORY_PATH_META[path].shortName;
  return scripts.map((item, idx) => {
    const cfg = focusConfigs[idx];
    const exp = Math.round(baseExp * cfg.expMult);
    const stones = Math.round(baseStones * cfg.stoneMult);
    const parts = [
      `+${exp} Tu Vi`,
      `+${stones} Thạch`,
      cfg.tickets ? `+${cfg.tickets} 🎟️` : '',
      cfg.tayTuy ? `+${cfg.tayTuy} 🌿` : '',
      cfg.huyetChau ? `+${cfg.huyetChau} 🩸` : '',
    ]
      .filter(Boolean)
      .join(' • ');

    return {
      id: cfg.id,
      label: item.label,
      alignment: path,
      hint: `[${pathTag}] ${cfg.extraTag} (${parts})`,
      outcomeText: item.outcome(name),
      deltas: {
        destiny: 10,
        dao_tam: cfg.daoDelta,
        ma_tinh: cfg.maDelta,
        co_duyen: cfg.duyenDelta,
        exp,
        stones,
        tickets: cfg.tickets,
        tay_tuy: cfg.tayTuy,
        huyet_chau: cfg.huyetChau,
      },
    };
  });
}

const STAGE_1_SCRIPTS: Record<StoryPath, BranchChapterScript> = {
  chinh: {
    title: 'Chương 1 (Nhánh Chính Đạo): Vạch Trần Ác Bá Ngoại Môn',
    narrative: (n, lead, apt) =>
      `Giữa đại hội ngoại môn, trưởng lão thấy ${n} mang tư chất ${apt} liền khinh khi cắt giảm tài nguyên. Đêm khuya, ${n} cùng [${lead}] chạm trán Ngoại Môn Ác Bá Vương Hổ đang cướp linh thạch của đệ tử yếu thế — con đường **Chính Đạo** mở ra trước mắt!`,
    choices: [
      { label: '🧘 Chính Diện Trừng Trị • Thu Phục Nhân Tâm', outcome: (n) => `${n} hành sự quang minh lỗi lạc, được đồng môn kính trọng và thu nhận phần thưởng Nhánh Chính Đạo!` },
      { label: '✨ Khổ Tu Linh Tuyền • Củng Cố Đạo Cơ', outcome: (n) => `${n} mượn linh tuyền sau núi tẩy luyện kinh mạch, vững bước tiến vào Chương 2.` },
      { label: '💎 Hoàn Trả Kho Bạc • Nhận Hậu Tạ Ngoại Môn', outcome: (n) => `Trưởng lão chính phái thưởng cho ${n} trọn vẹn chiến lợi phẩm Nhánh Chính Đạo!` },
    ],
  },
  ky: {
    title: 'Chương 1 (Nhánh Kỳ Đạo): Bàn Cờ Ngầm Sau Núi',
    narrative: (n, lead, apt) =>
      `Bị khinh thường vì tư chất ${apt}, ${n} không tranh cãi vô ích mà âm thầm lần theo dấu vết bí mật sau núi. Cùng [${lead}], ngươi bày mưu dụ Vương Hổ lộ sơ hở để thu trọn kho tàng **Kỳ Đạo**!`,
    choices: [
      { label: '☯️ Ngư Ông Đắc Lợi • Thu Hết Bảo Kho Kỳ Đạo', outcome: (n) => `${n} không mất một sợi tóc mà thu sạch phần thưởng hậu hĩnh của Nhánh Kỳ Đạo!` },
      { label: '🧭 Lần Theo Cổ Đồ • Mở Lối Tắt Bí Cảnh', outcome: (n) => `Bản đồ ẩn trong tay Vương Hổ dẫn ${n} tới nguồn tài nguyên dồi dào.` },
      { label: '🔮 Dùng Ảo Trận Khống Chế Ngoại Môn', outcome: (n) => `${n} thao túng cục diện ngoại môn, tiến vào Chương 2 với lợi thế tuyệt đối!` },
    ],
  },
  ma: {
    title: 'Chương 1 (Nhánh Ma Đạo): Nghịch Thiên Đoạt Mệnh',
    narrative: (n, lead, apt) =>
      `Tộc nhân cười nhạo ${n} chỉ có ${apt}. Đêm mưa tầm tã, sát ý bùng nổ — ${n} thúc giục [${lead}] đánh gục Vương Hổ và cướp đoạt toàn bộ bí khố luyện cổ/đan trên con đường **Ma Đạo**!`,
    choices: [
      { label: '🩸 Cưỡng Đoạt Toàn Bộ • Lợi Ích Đặt Trên Hết', outcome: (n) => `"Thiên đạo bất nhân, ta tự thành ma!" — ${n} vét sạch toàn bộ phần thưởng Nhánh Ma Đạo!` },
      { label: '🔥 Luyện Hóa Tinh Huyết • Bứt Phá Tức Thì', outcome: (n) => `${n} hấp thu tinh hoa đối thủ làm dưỡng liệu, khí thế cuồng bạo.` },
      { label: '🗡️ Trảm Thảo Trừ Căn • Uy Hiếp Ngoại Môn', outcome: (n) => `Cả ngoại môn run sợ trước thủ đoạn quyết tuyệt của ${n}!` },
    ],
  },
};

export function generateNextChapter(
  profile: PlayerProfile,
  overrideStageNumber?: number,
  overridePath?: StoryPath
): ProceduralChapter {
  const story = profile.story || createInitialStoryState();
  const tier = profile.aptitude_tier || 'HaPham';
  const isNguThu = profile.faction === 'NguThu';
  const name = profile.username;
  const aptName = getAptitudeDisplayName(profile.faction, tier);
  const coord = getStageChapterCoord(overrideStageNumber ?? story.chapters_completed + 1);
  const ch = coord.globalStage;
  const localStage = coord.stageInChapter;
  const leadUnit = isNguThu
    ? profile.active_pets?.[0]?.name || 'Linh Thú Đồng Hành'
    : profile.active_gus?.[0]?.name || 'Bản Mệnh Cổ';
  const playerCp = estimatePlayerCp(profile);

  // Ải 1 mỗi Chương (1, 11, 21): Khởi Nguyên chung của Chương (CHƯA phân đạo) — thắng Ải 1 mới rẽ 1 -> 3 đạo ở Ải 2!
  if (localStage === 1) {
    const boss = buildBranchBoss(ch, null, profile.faction);
    const dialogue = buildPreBattleDialogue(
      profile,
      boss,
      `Chương ${coord.chapterNum} • Ải 1`,
      null,
      leadUnit,
      playerCp
    );
    const situation = getStageSituation(ch, profile);
    return {
      stageName: `Chương ${coord.chapterNum} • Ải 1 • ${coord.arc.title}`,
      title: situation.title,
      narrative: situation.summary,
      boss,
      choices: tuneBranchChoices(STAGE_1_SCRIPTS.chinh.choices, 'chinh', ch, name),
      preBattleDialogue: dialogue,
      starRules: getStageStarRules(ch),
      drops: getStageDropInfo(ch),
      activePath: null,
      isFinalChapter: false,
    };
  }

  const chosenPath: StoryPath =
    overridePath || story.path_history?.[ch] || getResolvedStoryPath(story) || 'chinh';
  const stageNames = getBranchStageNames(chosenPath);

  const boss = buildBranchBoss(ch, chosenPath, profile.faction);
  const dialogue = buildPreBattleDialogue(
    profile,
    boss,
    `Chương ${coord.chapterNum} • Ải ${localStage}`,
    chosenPath,
    leadUnit,
    playerCp
  );

  // Đếm chuỗi ải đi liên tiếp cùng 1 nhánh trong cùng chương
  let consecutiveStreak = 1;
  const hist = story.path_history || {};
  const chapterStart = (coord.chapterNum - 1) * STAGES_PER_CHAPTER + 1;
  for (let prev = ch - 1; prev >= chapterStart + 1; prev--) {
    if (hist[prev] === chosenPath) consecutiveStreak += 1;
    else break;
  }

  const prevChoice = story.chronicle?.[0];
  const pathMeta = STORY_PATH_META[chosenPath];
  let continuityPrefix = '';
  if (prevChoice) {
    const prevMeta = STORY_PATH_META[prevChoice.alignment];
    const streakNote =
      consecutiveStreak >= 3
        ? ` 🔥 [Chuỗi ${consecutiveStreak} ải liên tiếp theo ${pathMeta.shortName}]`
        : prevChoice.alignment !== chosenPath && prevChoice.chapter > chapterStart
        ? ` 🔄 [Đổi hướng từ ${prevMeta.shortName} ➔ ${pathMeta.shortName}]`
        : '';
    continuityPrefix = `${pathMeta.icon}${streakNote} (Tiếp nối "${prevChoice.title}"): `;
    dialogue.unshift({
      speaker: 'boss',
      name: boss.bossName,
      text:
        consecutiveStreak >= 3
          ? `${pathMeta.icon} Ngươi đã đi ${consecutiveStreak} ải liên tiếp theo ${pathMeta.shortName} rồi sao, ${name}? Hôm nay bản tọa sẽ chặt đứt con đường này!`
          : `${pathMeta.icon} Chọn nhánh ${pathMeta.shortName} bước vào ải này hả ${name}? Đừng mơ vượt qua cửa của ta!`,
    });
  }

  const script = BRANCH_SCRIPTS[chosenPath][localStage - 2];
  const cleanTitle = script.title.replace(/^Chương\s+\d+\s*:\s*/i, `Ải ${localStage}: `);
  const arcNote =
    coord.chapterNum === 1 ? '' : `[${coord.arc.title}] `;
  return {
    stageName: `Chương ${coord.chapterNum} • Ải ${localStage} • ${stageNames[localStage - 1]}`,
    title: `Chương ${coord.chapterNum} • ${cleanTitle}`,
    narrative: `${continuityPrefix}${arcNote}${script.narrative(name, leadUnit, aptName)}`,
    boss,
    choices: tuneBranchChoices(script.choices, chosenPath, ch, name),
    preBattleDialogue: dialogue,
    starRules: getStageStarRules(ch),
    drops: getStageDropInfo(ch),
    activePath: chosenPath,
    isFinalChapter: ch === TOTAL_STORY_STAGES,
  };
}

export interface FinalEndingMeta {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  colorClass: string;
  description: string;
}

/**
 * Đại Kết Cục sau khi hoàn thành toàn bộ 3 Chương (30 Ải) dựa theo Đạo Lộ trung bình cộng
 */
export function resolveFinalEnding(profile: PlayerProfile): FinalEndingMeta {
  const story = profile.story || createInitialStoryState();
  const path = getResolvedStoryPath(story);

  if (path === 'ma' || (!path && story.ma_tinh >= story.dao_tam + 15)) {
    return {
      id: 'vinh-sinh-ma-ton',
      title: 'VĨNH SINH MA TÔN • LUYỆN THIÊN ĐẠI ĐẠO',
      subtitle: 'Đại Kết Cục Nhánh Ma Đạo (Chinh Phục 3/3 Chương • 30 Ải)',
      badge: '🩸 MA ĐẠO CHÍ TÔN',
      colorClass: 'from-rose-500 via-purple-400 to-amber-400',
      description: `Đạp đổ Cửu Thiên Tiên Đế tại Chương 3 — Ải 10, ${profile.username} không từ thủ đoạn để vượt qua giới hạn tư chất và số mệnh. Ngươi luyện hóa cả Thiên Đạo thành nền tảng, bước lên ngôi vị VĨNH SINH MA TÔN chấn động vạn giới!`,
    };
  }

  if (path === 'ky') {
    return {
      id: 'hon-don-ky-ton',
      title: 'HỖN ĐỘN KỲ TÔN • SIÊU THOÁT TÚC MỆNH',
      subtitle: 'Đại Kết Cục Nhánh Kỳ Đạo (Chinh Phục 3/3 Chương • 30 Ải)',
      badge: '☯️ KỲ ĐẠO CHÍ TÔN',
      colorClass: 'from-cyan-300 via-teal-300 to-amber-300',
      description: `Bằng mưu lược thâm sâu qua 3 Chương (30 Ải) biến ảo, ${profile.username} lật ngược bàn cờ của Thiên Đạo Chấp Pháp Giả và cắt đứt sợi tơ Túc Mệnh. Không phục tùng bất kỳ trật tự nào, ngươi trở thành HỖN ĐỘN KỲ TÔN tự do tuyệt đối giữa vạn tượng!`,
    };
  }

  return {
    id: 'vo-thuong-dao-ton',
    title: 'VÔ THƯỢNG ĐẠO TÔN • BẠCH NHẬT PHI THĂNG',
    subtitle: 'Đại Kết Cục Nhánh Chính Đạo (Chinh Phục 3/3 Chương • 30 Ải)',
    badge: '🌿 CHÍNH ĐẠO PHI THĂNG',
    colorClass: 'from-amber-300 via-yellow-200 to-emerald-400',
    description: `Qua trăm ngàn phiên bế quan giữ vững đạo tâm và tiêu diệt Huyết Hải Ma Tổ ở Chương 3 — Ải 10, ${profile.username} đã cứu rỗi linh mạch Ngũ Vực. Tiên môn rộng mở, rồng phượng đón chào, ngươi chính thức bạch nhật phi thăng thành VÔ THƯỢNG ĐẠO TÔN!`,
  };
}
