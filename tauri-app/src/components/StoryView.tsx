import React, { useState } from 'react';
import { PlayerProfile } from '../types';
import {
  createInitialStoryState,
  generateNextChapter,
  getAptitudeDisplayName,
  getAptitudeMeta,
  getNextAptitudeTier,
  resolveFinalEnding,
  StoryChoice,
} from '../data/storyEngine';
import {
  Sparkles,
  Flame,
  Compass,
  RefreshCw,
  Crown,
  Swords,
  Lock,
  CheckCircle2,
  Skull,
  ScrollText,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TopDownBossArena } from './TopDownBossArena';
import { getPetArt, getGuArt } from '../utils/petAssets';

interface StoryViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

const STAGE_NAMES = [
  'Thanh Vân Ngoại Môn',
  'Hắc Phong Cốc',
  'Cổ Huyết Bí Cảnh',
  'Thiên Lôi Cấm Địa',
  'Vạn Kiếm Trũng',
  'Cửu U Ma Điện',
];

function getStageRequiredCp(stageNum: number): number {
  const table = [1050, 1450, 2050, 2800, 3600];
  if (stageNum <= table.length) return table[stageNum - 1];
  return 3600 + (stageNum - 5) * 900;
}

export const StoryView: React.FC<StoryViewProps> = ({ profile, setProfile, addToast }) => {
  const story = profile.story || createInitialStoryState();
  const [chapter, setChapter] = useState(() => generateNextChapter(profile));
  const [lastOutcome, setLastOutcome] = useState<string | null>(null);
  const [duelState, setDuelState] = useState<'map' | 'fighting' | 'won' | 'lost'>('map');
  const [showAptitudeDrawer, setShowAptitudeDrawer] = useState(false);
  const [showChronicle, setShowChronicle] = useState(false);

  const isNguThu = profile.faction === 'NguThu';
  const playerCp =
    850 +
    (isNguThu
      ? profile.active_pets.reduce(
          (s, p) => s + Math.floor(p.hp / 2 + p.atk * 3 + p.def * 2 + p.spd * 2),
          0
        )
      : profile.active_gus.reduce(
          (s, g) => s + Math.floor(g.hp_bonus / 2 + g.atk_bonus * 3 + g.def_bonus * 2 + g.chuyen * 50),
          0
        )) +
    profile.current_streak_days * 20;

  const currency = isNguThu ? profile.inventory.linh_thach : profile.inventory.nguyen_thach;
  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';

  const aptitude = getAptitudeMeta(profile.aptitude_tier);
  const aptitudeName = getAptitudeDisplayName(profile.faction, profile.aptitude_tier);
  const nextTier = getNextAptitudeTier(profile.aptitude_tier);
  const nextTierName = nextTier ? getAptitudeDisplayName(profile.faction, nextTier) : null;

  const isEndingReached = story.destiny_points >= 100;
  const finalEnding = isEndingReached ? resolveFinalEnding(profile) : null;

  const currentStage = story.chapters_completed + 1;
  const mapStartStage = Math.max(1, currentStage - 2);
  const visibleStages = Array.from({ length: 6 }, (_, i) => mapStartStage + i);

  const bossArt =
    chapter.boss.faction === 'NguThu'
      ? getPetArt(chapter.boss.unitName)
      : getGuArt(chapter.boss.unitName);

  // Nâng bậc Linh Căn / Tư Chất
  const handleUpgradeAptitude = (method: 'chinh' | 'ma') => {
    if (!nextTier) {
      addToast('✨ Tư chất của bạn đã đạt tới đỉnh phong Cực Phẩm!');
      return;
    }

    const cost = method === 'chinh' ? 150 : 70;
    if (currency < cost) {
      addToast(`⚠️ Cần ${cost} ${currencyLabel} để thực hiện nghi thức này!`);
      return;
    }

    confetti({ particleCount: 110, spread: 75, origin: { y: 0.5 } });

    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach -= cost;
      else inv.nguyen_thach -= cost;

      const curStory = prev.story || createInitialStoryState();
      const newStory = {
        ...curStory,
        dao_tam: curStory.dao_tam + (method === 'chinh' ? 15 : 0),
        ma_tinh: curStory.ma_tinh + (method === 'ma' ? 25 : 0),
        destiny_points: Math.min(100, curStory.destiny_points + 10),
        chronicle: [
          {
            id: crypto.randomUUID(),
            chapter: curStory.chapters_completed,
            title: method === 'chinh' ? 'Nghi Thức Tẩy Tủy Phạt Mao' : 'Huyết Lệ Cấm Thuật Cải Mệnh',
            choiceText: method === 'chinh' ? 'Tẩy Tủy Chính Đạo' : 'Bất Chấp Thủ Đoạn (Ma Đạo)',
            outcome: `Tư chất nghịch thiên cải mệnh, thăng cấp lên [${getAptitudeDisplayName(
              prev.faction,
              nextTier
            )}]!`,
            alignment: method,
          },
          ...curStory.chronicle,
        ].slice(0, 20),
      };

      return {
        ...prev,
        aptitude_tier: nextTier,
        linh_can: getAptitudeDisplayName(prev.faction, nextTier),
        inventory: inv,
        story: newStory,
      };
    });

    addToast(
      method === 'chinh'
        ? `🌿 Tẩy Tủy Thành Công! Tư chất thăng lên [${nextTierName}] (+15 Đạo Tâm)!`
        : `🩸 Huyết Lệ Cấm Thuật Thành Công! Tư chất thăng lên [${nextTierName}] (+25 Ma Tính)!`
    );
  };

  // Chọn nhánh cốt truyện sau khi phá ải
  const handleSelectChoice = (choice: StoryChoice) => {
    const nextDestiny = Math.min(100, story.destiny_points + choice.deltas.destiny);
    const willReachEnding = nextDestiny >= 100 && story.destiny_points < 100;

    setLastOutcome(choice.outcomeText);

    setProfile((prev) => {
      const curStory = prev.story || createInitialStoryState();
      const nextStory = {
        ...curStory,
        dao_tam: curStory.dao_tam + (choice.deltas.dao_tam || 0),
        ma_tinh: curStory.ma_tinh + (choice.deltas.ma_tinh || 0),
        co_duyen: curStory.co_duyen + (choice.deltas.co_duyen || 0),
        destiny_points: Math.min(100, curStory.destiny_points + choice.deltas.destiny),
        chapters_completed: curStory.chapters_completed + 1,
        chronicle: [
          {
            id: crypto.randomUUID(),
            chapter: curStory.chapters_completed + 1,
            title: chapter.title,
            choiceText: choice.label,
            outcome: choice.outcomeText,
            alignment: choice.alignment,
          },
          ...curStory.chronicle,
        ].slice(0, 25),
      };

      const inv = { ...prev.inventory };
      if (choice.deltas.stones) {
        inv.linh_thach += choice.deltas.stones;
        inv.nguyen_thach += choice.deltas.stones;
      }

      const nextProfile: PlayerProfile = {
        ...prev,
        tu_vi_exp: prev.tu_vi_exp + (choice.deltas.exp || 0),
        inventory: inv,
        story: nextStory,
      };

      setChapter(generateNextChapter(nextProfile));
      setDuelState('map');
      return nextProfile;
    });

    if (willReachEnding) {
      confetti({ particleCount: 220, spread: 110, origin: { y: 0.45 } });
      addToast('👑 ĐIỂM THIÊN MỆNH HỘI TỤ 100%! ĐẠI KẾT CỤC ĐẠO ĐỒ ĐÃ ĐƯỢC KHAI MỞ!');
    } else {
      addToast(`📜 Đã vượt Ải ${currentStage} • ${choice.label}!`);
    }
  };

  // Trùng Sinh Kiếp Mới (New Game+)
  const handleReincarnate = () => {
    confetti({ particleCount: 140, spread: 80, origin: { y: 0.5 } });
    setProfile((prev) => {
      const resetStory = createInitialStoryState();
      const nextProfile: PlayerProfile = {
        ...prev,
        tu_vi_exp: prev.tu_vi_exp + 200,
        story: resetStory,
      };
      setChapter(generateNextChapter(nextProfile));
      setDuelState('map');
      return nextProfile;
    });
    setLastOutcome(null);
    addToast('🔄 Trùng Sinh Kiếp Mới! Giữ nguyên Cảnh Giới, Linh Thú/Cổ Trùng & Tư Chất (+200 Tu Vi)!');
  };

  const canBeatComfortably = playerCp >= chapter.boss.recommendedCp;

  return (
    <div className="space-y-4">
      {/* ================================================================= */}
      {/* 1. THANH HUD TRÊN CÙNG GỌN GÀNG (TƯ CHẤT • THIÊN MỆNH • CÔNG CỤ)  */}
      {/* ================================================================= */}
      <div className="rounded-2xl border border-amber-500/25 bg-[#07110f]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border ${aptitude.badgeClass}`}>
              {aptitudeName} ({aptitude.multiplier.toFixed(2)}x)
            </span>
            {nextTier && (
              <button
                type="button"
                onClick={() => {
                  setShowAptitudeDrawer(!showAptitudeDrawer);
                  setShowChronicle(false);
                }}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 transition flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" /> Cải Mệnh / Tẩy Tủy
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-300 border-l border-slate-800 pl-3">
            <span>
              Đạo Tâm: <strong className="text-emerald-300">{story.dao_tam}</strong>
            </span>
            <span>
              Ma Tính: <strong className="text-rose-300">{story.ma_tinh}</strong>
            </span>
            <span>
              Cơ Duyên: <strong className="text-cyan-300">{story.co_duyen}</strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Điểm Thiên Mệnh */}
          <div className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <div className="w-28 h-2 rounded-full bg-black/80 border border-amber-500/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-cyan-300 transition-all duration-500"
                style={{ width: `${Math.min(100, story.destiny_points)}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-amber-300 font-bold">
              {story.destiny_points}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowChronicle(!showChronicle);
              setShowAptitudeDrawer(false);
            }}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center gap-1 transition"
          >
            <ScrollText className="w-3.5 h-3.5 text-amber-300" /> Nhật Ký ({story.chronicle.length})
          </button>
        </div>
      </div>

      {/* Drawer Tẩy Tủy / Cải Mệnh (chỉ mở khi bấm) */}
      {showAptitudeDrawer && nextTier && (
        <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-[#0a1815] to-[#140b18] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Nghịch Thiên Cải Mệnh ➔ [{nextTierName}]
            </h3>
            <span className="text-[11px] text-slate-400">
              Hiện có: <strong className="text-cyan-300">{currency} {currencyLabel}</strong>
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleUpgradeAptitude('chinh')}
              className="p-3 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/50 text-left transition"
            >
              <div className="text-xs font-bold text-emerald-200 flex items-center justify-between">
                <span>🌿 Tẩy Tủy Chính Đạo</span>
                <span className="font-mono text-amber-300">150 {currencyLabel}</span>
              </div>
              <p className="text-[11px] text-emerald-300/80 mt-1">
                Dùng linh đan thanh tẩy kinh mạch. Tăng +15 Đạo Tâm, không nhiễm sát khí.
              </p>
            </button>
            <button
              type="button"
              onClick={() => handleUpgradeAptitude('ma')}
              className="p-3 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/50 text-left transition"
            >
              <div className="text-xs font-bold text-rose-200 flex items-center justify-between">
                <span>🩸 Cấm Thuật Ma Đạo (Rẻ hơn)</span>
                <span className="font-mono text-amber-300">70 {currencyLabel}</span>
              </div>
              <p className="text-[11px] text-rose-300/80 mt-1">
                Đoạt linh căn cưỡng ép, tốn ít {currencyLabel} hơn nhưng tăng +25 Ma Tính.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Drawer Nhật Ký Hành Trình */}
      {showChronicle && (
        <div className="rounded-2xl border border-slate-700 bg-[#070f0e]/95 p-4 space-y-2 max-h-52 overflow-y-auto">
          <h3 className="text-xs font-bold text-amber-200">📜 Biên Niên Sử Đạo Đồ</h3>
          {story.chronicle.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa có ghi chép nào. Hãy vượt Ải 1 ngay!</p>
          ) : (
            story.chronicle.map((entry) => (
              <div key={entry.id} className="p-2.5 rounded-xl bg-black/45 border border-slate-800 text-xs">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-amber-200">
                    Ải {entry.chapter}: {entry.title}
                  </span>
                  <span className="text-slate-400">{entry.choiceText}</span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1">{entry.outcome}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. ĐẠI KẾT CỤC (KHI ĐẠT 100% ĐIỂM THIÊN MỆNH)                     */}
      {/* ================================================================= */}
      {isEndingReached && finalEnding ? (
        <div
          className={`rounded-2xl border-2 border-amber-400/70 p-6 text-center space-y-4 bg-gradient-to-b from-[#141008] via-[#0a1412] to-[#050a09]`}
        >
          <div className="w-16 h-16 mx-auto rounded-full bg-black/50 border border-amber-400/60 flex items-center justify-center">
            <Crown className="w-8 h-8 text-amber-300" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-amber-300 font-bold">
              {finalEnding.badge}
            </span>
            <h2
              className={`text-2xl font-black mt-1 bg-gradient-to-r ${finalEnding.colorClass} bg-clip-text text-transparent`}
            >
              {finalEnding.title}
            </h2>
            <p className="text-sm text-amber-200 font-semibold mt-0.5">{finalEnding.subtitle}</p>
          </div>
          <p className="text-xs text-slate-200 max-w-2xl mx-auto leading-relaxed">
            {finalEnding.description}
          </p>
          <button
            type="button"
            onClick={handleReincarnate}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-2 hover:brightness-110 transition shadow-lg"
          >
            <RefreshCw className="w-4 h-4" /> Trùng Sinh Kiếp Mới (+200 Tu Vi)
          </button>
        </div>
      ) : duelState === 'fighting' ? (
        /* =============================================================== */
        /* 3. ĐẤU TRƯỜNG KHIÊU CHIẾN TOP-DOWN 60FPS                        */
        /* =============================================================== */
        <TopDownBossArena
          profile={profile}
          boss={chapter.boss}
          onVictory={() => {
            setDuelState('won');
            addToast(`🏆 Đã đánh bại ${chapter.boss.bossName}! Quyển trục cốt truyện đã khai mở!`);
          }}
          onDefeat={() => {
            setDuelState('lost');
            addToast(`💀 Bại trận trước ${chapter.boss.bossName}! Hãy tu luyện Pomodoro thêm để mạnh hơn!`);
          }}
          onExit={() => setDuelState('map')}
        />
      ) : duelState === 'won' ? (
        /* =============================================================== */
        /* 4. QUYỂN TRỤC LỰA CHỌN CỐT TRUYỆN SAU KHI PHÁ ẢI                */
        /* =============================================================== */
        <div className="rounded-2xl border border-emerald-500/50 bg-gradient-to-b from-[#0b1f1a] to-[#060d0c] p-5 space-y-4 shadow-2xl">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-[11px] font-extrabold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> ĐÃ PHÁ ẢI {currentStage} — CHỌN NHÁNH ĐẠO ĐỒ
              </span>
              <h2 className="text-lg font-extrabold text-amber-100 mt-0.5">{chapter.title}</h2>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-200 font-semibold">
              {chapter.stageName}
            </span>
          </div>

          <p className="text-xs text-slate-200 leading-relaxed bg-black/40 p-3.5 rounded-xl border border-amber-500/20">
            {chapter.narrative}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {chapter.choices.map((choice) => {
              const style =
                choice.alignment === 'chinh'
                  ? 'border-emerald-500/45 bg-emerald-950/35 hover:bg-emerald-900/45 text-emerald-100'
                  : choice.alignment === 'ma'
                  ? 'border-rose-500/45 bg-rose-950/35 hover:bg-rose-900/45 text-rose-100'
                  : 'border-cyan-500/45 bg-cyan-950/35 hover:bg-cyan-900/45 text-cyan-100';
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handleSelectChoice(choice)}
                  className={`p-3.5 rounded-xl border text-left transition transform hover:-translate-y-0.5 flex flex-col justify-between gap-2 ${style}`}
                >
                  <div>
                    <div className="text-xs font-extrabold">{choice.label}</div>
                    <p className="text-[11px] opacity-85 mt-1 leading-relaxed">{choice.hint}</p>
                  </div>
                  <div className="text-[10px] font-mono text-amber-300 pt-2 border-t border-white/10 flex flex-wrap gap-2">
                    {choice.deltas.exp ? <span>+{choice.deltas.exp} Tu Vi</span> : null}
                    {choice.deltas.stones ? <span>+{choice.deltas.stones} Thạch</span> : null}
                    <span>+{choice.deltas.destiny}% Thiên Mệnh</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* =============================================================== */
        /* 5. GIAO DIỆN BẢN ĐỒ VƯỢT ẢI BÍ CẢNH (STAGE MAP)                 */
        /* =============================================================== */
        <div className="space-y-4">
          {lastOutcome && (
            <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 px-4 py-2.5 text-xs text-amber-100">
              📜 <strong>Dư âm ải trước:</strong> {lastOutcome}
            </div>
          )}

          {/* Bản đồ đường ải trực quan trên nền sơn thủy */}
          <div className="relative rounded-2xl border border-amber-500/35 overflow-hidden shadow-2xl">
            <img
              src={isNguThu ? '/assets/dong-phu-bg.jpg' : '/assets/co-quang-bg.jpg'}
              alt="Bản đồ bí cảnh"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#040a09]/80 via-[#061210]/70 to-[#040a09]/95" />

            <div className="relative z-10 p-5 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Bản Đồ Vượt Ải Bí Cảnh
                  </span>
                  <h2 className="text-base font-black text-white mt-0.5">
                    {chapter.stageName} • Ải {currentStage}
                  </h2>
                </div>
                <span className="text-xs font-mono px-3 py-1 rounded-xl bg-black/65 border border-amber-500/35 text-amber-300 font-bold">
                  Chiến Lực Của Bạn: ⚔️ {playerCp.toLocaleString()}
                </span>
              </div>

              {/* Chuỗi 6 Nút Ải nối tiếp nhau */}
              <div className="relative flex items-center justify-between gap-2 overflow-x-auto py-3 px-1">
                {/* Đường nối vàng mờ phía sau */}
                <div className="hidden sm:block absolute left-8 right-8 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-emerald-500/50 via-amber-400/60 to-slate-700/60 pointer-events-none" />

                {visibleStages.map((stageNum) => {
                  const isCleared = stageNum < currentStage;
                  const isCurrent = stageNum === currentStage;
                  const reqCp = getStageRequiredCp(stageNum);
                  const stageLabel = STAGE_NAMES[(stageNum - 1) % STAGE_NAMES.length];

                  return (
                    <div
                      key={stageNum}
                      className="relative z-10 flex flex-col items-center text-center min-w-[96px]"
                    >
                      <button
                        type="button"
                        disabled={!isCurrent}
                        onClick={() => isCurrent && setDuelState('fighting')}
                        className={`w-14 h-14 rounded-2xl border-2 flex flex-col items-center justify-center transition-all ${
                          isCleared
                            ? 'bg-emerald-950/90 border-emerald-400/80 text-emerald-300 shadow-lg shadow-emerald-950/50'
                            : isCurrent
                            ? 'bg-gradient-to-b from-amber-500/30 to-red-950/90 border-amber-300 text-amber-200 scale-110 shadow-xl shadow-amber-500/30 cursor-pointer hover:scale-115 animate-pulse'
                            : 'bg-black/75 border-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                        title={isCurrent ? `Vào Ải ${stageNum} Khiêu Chiến Top-Down` : stageLabel}
                      >
                        {isCleared ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                        ) : isCurrent ? (
                          <Swords className="w-6 h-6 text-amber-300" />
                        ) : (
                          <Lock className="w-5 h-5 text-slate-600" />
                        )}
                        <span className="text-[10px] font-black mt-0.5">Ải {stageNum}</span>
                      </button>

                      <span
                        className={`text-[10px] font-bold mt-2 leading-tight max-w-[92px] truncate ${
                          isCurrent ? 'text-amber-200' : isCleared ? 'text-emerald-300' : 'text-slate-500'
                        }`}
                      >
                        {stageLabel}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 mt-0.5">
                        {isCleared ? 'Đã Phá' : `${reqCp.toLocaleString()} CP`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Thẻ Thông Tin Boss Thủ Ải Hiện Tại & Nút Vào Trận Top-Down */}
          <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-r from-[#0a1412] via-[#130c10] to-[#0a1412] p-5 flex flex-col md:flex-row items-center gap-5 shadow-xl">
            {/* Boss Portrait */}
            <div className="relative shrink-0">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-rose-500/70 shadow-lg shadow-rose-950/60 bg-black">
                <img
                  src={bossArt.src}
                  alt={chapter.boss.bossName}
                  className="w-full h-full object-cover"
                  style={{ filter: bossArt.filter }}
                />
              </div>
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-extrabold shadow">
                BOSS ẢI {currentStage}
              </span>
            </div>

            {/* Boss Stats & Stage Lore */}
            <div className="flex-1 text-center md:text-left space-y-2">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <h3 className="text-base font-black text-amber-100">{chapter.boss.bossName}</h3>
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-rose-950/80 border border-rose-500/40 text-rose-300 font-semibold">
                  {chapter.boss.bossRealm}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                {chapter.narrative}
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-[11px] font-mono">
                <span className="text-rose-300">❤️ HP {chapter.boss.maxHp}</span>
                <span className="text-amber-300">⚔️ ATK {chapter.boss.atk}</span>
                <span className="text-cyan-300">🛡️ DEF {chapter.boss.def}</span>
                <span
                  className={`px-2 py-0.5 rounded font-bold ${
                    canBeatComfortably
                      ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-950/70 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  Đề nghị: {chapter.boss.recommendedCp.toLocaleString()} CP
                </span>
              </div>

              {duelState === 'lost' && (
                <div className="text-[11px] text-rose-300 flex items-center justify-center md:justify-start gap-1.5 pt-1">
                  <Skull className="w-3.5 h-3.5" />
                  <span>Vừa bại trận! Hãy Bế Quan Pomodoro hoặc Tẩy Tủy để tăng chiến lực rồi thử lại!</span>
                </div>
              )}
              {!canBeatComfortably && duelState !== 'lost' && (
                <div className="text-[11px] text-amber-300/90 flex items-center justify-center md:justify-start gap-1">
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  <span>Chiến lực đang thấp hơn Boss — hãy né vòng đỏ thật khéo hoặc tu luyện thêm!</span>
                </div>
              )}
            </div>

            {/* Big Action Button */}
            <div className="shrink-0 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setDuelState('fighting')}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs shadow-xl shadow-amber-500/25 flex items-center gap-2 transition transform active:scale-95"
              >
                <Swords className="w-4 h-4" />
                <span>{duelState === 'lost' ? 'TÁI CHIẾN TOP-DOWN' : `KHIÊU CHIẾN ẢI ${currentStage}`}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-[10px] text-slate-400">
                Đánh Theo Lượt Top-Down • Tối đa 3 {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} ra sân
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
