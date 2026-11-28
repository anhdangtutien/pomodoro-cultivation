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
import { BookOpen, Sparkles, Flame, Compass, RefreshCw, Crown, Swords, Lock, CheckCircle2, Skull } from 'lucide-react';
import confetti from 'canvas-confetti';
import { StoryBossDuel } from './StoryBossDuel';
import { getPetArt, getGuArt } from '../utils/petAssets';

interface StoryViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

export const StoryView: React.FC<StoryViewProps> = ({ profile, setProfile, addToast }) => {
  const story = profile.story || createInitialStoryState();
  const [chapter, setChapter] = useState(() => generateNextChapter(profile));
  const [lastOutcome, setLastOutcome] = useState<string | null>(null);
  const [duelState, setDuelState] = useState<'locked' | 'fighting' | 'won' | 'lost'>('locked');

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

  // Nâng bậc Linh Căn / Tư Chất (Chính Đạo Tẩy Tủy hoặc Ma Đạo Cấm Thuật)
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

  // Chọn nhánh cốt truyện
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

      // Sinh ngay chương tiếp theo dựa trên profile mới & khóa lại bằng Boss ải tiếp theo
      setChapter(generateNextChapter(nextProfile));
      setDuelState('locked');
      return nextProfile;
    });

    if (willReachEnding) {
      confetti({ particleCount: 220, spread: 110, origin: { y: 0.45 } });
      addToast('🌟 ĐIỂM THIÊN MỆNH ĐẠT 100/100! ĐẠI KẾT CỤC CUỐI CÙNG ĐÃ KHAI MỞ!');
    } else {
      addToast(`📜 ${choice.outcomeText}`);
    }
  };

  // Luân hồi chơi lại cốt truyện mới để mở các kết cục khác
  const handleReincarnateStory = () => {
    setProfile((prev) => {
      const resetStory = createInitialStoryState();
      const next = { ...prev, story: resetStory };
      setChapter(generateNextChapter(next));
      setDuelState('locked');
      return next;
    });
    setLastOutcome(null);
    addToast('☯️ Luân hồi chuyển kiếp cốt truyện mới (giữ nguyên toàn bộ Pet, Cảnh Giới & Tài Nguyên)!');
  };

  return (
    <div className="space-y-5">
      {/* 1. ĐIỂM HỘI TỤ THIÊN MỆNH & NHÂN QUẢ */}
      <div className="xianxia-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-amber-200 font-xianxia flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-400" />
              Nhân Quả Hội Tụ • Thiên Mệnh Đạo Đồ
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Mọi lựa chọn (Chính Đạo Tẩy Tủy hay Ma Đạo không từ thủ đoạn) đều hội tụ về mốc 100 Điểm để định đoạt Đại Kết Cục!
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-cyan-950/60 border border-cyan-700/60 text-cyan-300 font-bold">
              ✨ Đạo Tâm: {story.dao_tam}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-700/60 text-rose-300 font-bold">
              🩸 Ma Tính: {story.ma_tinh}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-700/60 text-amber-300 font-bold">
              🔮 Cơ Duyên: {story.co_duyen}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-amber-200/80 font-medium">Tiến Độ Hội Tụ Đại Kết Cục:</span>
            <span className="font-mono font-bold text-amber-300">{story.destiny_points} / 100 Điểm</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/70 border border-amber-500/30 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-500 transition-all duration-500"
              style={{ width: `${Math.min(100, story.destiny_points)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. NGHỊCH THIÊN CẢI MỆNH (TẨY TỦY / MA ĐẠO CẤM THUẬT) */}
      <div className="xianxia-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${aptitude.badgeClass}`}>
              {aptitude.multiplier.toFixed(2)}x Tốc Độ Tu Luyện
            </span>
            <h4 className={`text-sm font-extrabold ${aptitude.colorClass}`}>{aptitudeName}</h4>
          </div>
          <p className="text-xs text-slate-400 max-w-xl">{aptitude.description}</p>
        </div>

        {nextTier ? (
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={() => handleUpgradeAptitude('chinh')}
              className="px-3.5 py-2 rounded-xl bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-600/60 text-emerald-200 text-xs font-bold flex items-center gap-1.5 transition"
              title={`Thăng lên ${nextTierName} (+15 Đạo Tâm)`}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Tẩy Tủy Chính Đạo (150 {currencyLabel})
            </button>

            <button
              onClick={() => handleUpgradeAptitude('ma')}
              className="px-3.5 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-600/60 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition"
              title={`Thăng lên ${nextTierName} (+25 Ma Tính)`}
            >
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              Cấm Thuật Ma Đạo (70 {currencyLabel})
            </button>
          </div>
        ) : (
          <span className="px-3.5 py-2 rounded-xl bg-amber-950/60 border border-amber-500/50 text-amber-300 text-xs font-bold">
            🌟 Đã Đạt Tư Chất Cực Phẩm
          </span>
        )}
      </div>

      {/* 3. ĐẠI KẾT CỤC CUỐI CÙNG HOẶC CHƯƠNG CỐT TRUYỆN TỰ SINH */}
      {isEndingReached && finalEnding ? (
        <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-[#1e1508] via-[#0c1210] to-[#080d0c] p-8 text-center space-y-5 shadow-2xl">
          <div className="flex justify-center">
            <span className="px-4 py-1 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 text-xs font-black tracking-widest">
              {finalEnding.badge}
            </span>
          </div>

          <Crown className="w-12 h-12 text-amber-400 mx-auto" />

          <div>
            <p className="text-xs uppercase tracking-widest text-slate-400">{finalEnding.subtitle}</p>
            <h2
              className={`text-2xl md:text-3xl font-black mt-1 bg-gradient-to-r ${finalEnding.colorClass} bg-clip-text text-transparent font-xianxia`}
            >
              {finalEnding.title}
            </h2>
          </div>

          <p className="text-sm text-slate-200 max-w-2xl mx-auto leading-relaxed">
            {finalEnding.description}
          </p>

          <button
            onClick={handleReincarnateStory}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-2 hover:brightness-110 shadow-lg transition"
          >
            <RefreshCw className="w-4 h-4" />
            ☯️ Luân Hồi Chuyển Thế (Mở Kết Cục Khác)
          </button>
        </div>
      ) : (
        <div className="xianxia-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-amber-400">
                {chapter.stageName}
              </span>
              <h3 className="text-base font-extrabold text-white mt-0.5 font-xianxia flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                {chapter.title}
              </h3>
            </div>
          </div>

          {lastOutcome && (
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200">
              <strong>Kết quả chương trước:</strong> {lastOutcome}
            </div>
          )}

          <p className="text-sm text-slate-200 leading-relaxed bg-black/35 p-4 rounded-xl border border-slate-800/80">
            {chapter.narrative}
          </p>

          {/* GIAI ĐOẠN 1: THÁCH ĐẤU SOLO THỦ ẢI (ĐỘ KHÓ TĂNG DẦN) */}
          {duelState === 'fighting' ? (
            <StoryBossDuel
              profile={profile}
              boss={chapter.boss}
              onVictory={() => {
                setDuelState('won');
                addToast(
                  `🏆 Đã đánh bại Thủ Ải [${chapter.boss.bossName}]! Các lựa chọn cốt truyện đã được mở khóa!`
                );
              }}
              onDefeat={() => {
                setDuelState('lost');
                addToast(
                  `💀 Bạn đã bị [${chapter.boss.bossName}] đánh bại! Hãy Bế Quan (Pomodoro), Tẩy Tủy hoặc nâng cấp Pet/Cổ để mạnh hơn!`
                );
              }}
            />
          ) : duelState !== 'won' ? (
            <div className="rounded-xl border border-rose-500/40 bg-gradient-to-r from-[#1c0c12] to-[#0e090c] p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-rose-500/70 bg-black shrink-0">
                    <img
                      src={
                        chapter.boss.faction === 'NguThu'
                          ? getPetArt(chapter.boss.unitName).src
                          : getGuArt(chapter.boss.unitName).src
                      }
                      alt={chapter.boss.bossName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-rose-950 border border-rose-700 text-rose-300">
                      Thủ Ải {chapter.boss.stageNumber} • {chapter.boss.bossRealm}
                    </span>
                    <h4 className="text-sm font-extrabold text-white mt-1">
                      {chapter.boss.bossName}
                    </h4>
                    <p className="text-[11px] text-slate-300">
                      HP {chapter.boss.maxHp} • Công {chapter.boss.atk} • Đề xuất:{' '}
                      <strong
                        className={
                          playerCp >= chapter.boss.recommendedCp
                            ? 'text-emerald-300'
                            : 'text-rose-400'
                        }
                      >
                        {chapter.boss.recommendedCp.toLocaleString()} CP
                      </strong>{' '}
                      (Bạn: {playerCp.toLocaleString()} CP)
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setDuelState('fighting')}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:brightness-110 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-950/60 shrink-0 transition"
                >
                  <Swords className="w-4 h-4" />
                  {duelState === 'lost' ? 'Phục Thù Thủ Ải Ngay' : 'Thách Đấu Solo Thủ Ải'}
                </button>
              </div>

              {duelState === 'lost' && (
                <div className="p-2.5 rounded-lg bg-red-950/70 border border-red-700 text-xs text-red-200 flex items-center gap-2">
                  <Skull className="w-4 h-4 text-red-400 shrink-0" />
                  <span>
                    Tu vi hiện tại chưa đủ để vượt ải này! Hãy quay về <strong>Bế Quan (Pomodoro)</strong>, nâng cấp Linh Thú / Cổ Trùng hoặc Tẩy Tủy cải mệnh rồi khiêu chiến lại!
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 text-[11px] text-amber-300/80 pt-1 border-t border-white/10">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Lựa chọn nhân quả đang bị khóa — phải chiến thắng Solo Thủ Ải mới được quyết định số mệnh!
                </span>
              </div>
            </div>
          ) : (
            /* GIAI ĐOẠN 2: ĐÃ THẮNG THỦ ẢI -> MỞ KHÓA LỰA CHỌN NHÂN QUẢ */
            <div className="space-y-2.5 pt-1">
              <div className="p-2.5 rounded-lg bg-emerald-950/50 border border-emerald-700/60 text-xs text-emerald-300 font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Đã đánh bại Thủ Ải [{chapter.boss.bossName}]! Hãy đưa ra lựa chọn nhân quả của bạn:
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {chapter.choices.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleSelectChoice(c)}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      c.alignment === 'ma'
                        ? 'border-rose-600/50 bg-rose-950/25 hover:bg-rose-950/55 text-rose-100'
                        : c.alignment === 'chinh'
                        ? 'border-cyan-600/50 bg-cyan-950/25 hover:bg-cyan-950/55 text-cyan-100'
                        : 'border-amber-600/50 bg-amber-950/25 hover:bg-amber-950/55 text-amber-100'
                    }`}
                  >
                    <span className="text-xs font-bold">{c.label}</span>
                    <span className="text-[11px] font-mono opacity-85 shrink-0">{c.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. NHẬT KÝ ĐẠO ĐỒ (CHRONICLE) */}
      {story.chronicle.length > 0 && (
        <div className="xianxia-panel rounded-2xl p-4 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300/90">
            📜 Nhật Ký Đạo Đồ ({story.chronicle.length} sự kiện)
          </h4>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {story.chronicle.map((entry) => (
              <div
                key={entry.id}
                className="text-xs p-2.5 rounded-lg bg-black/40 border border-slate-800/80 text-slate-300"
              >
                <span
                  className={`font-bold mr-1.5 ${
                    entry.alignment === 'ma'
                      ? 'text-rose-400'
                      : entry.alignment === 'chinh'
                      ? 'text-cyan-400'
                      : 'text-amber-400'
                  }`}
                >
                  [{entry.title}]
                </span>
                {entry.outcome}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
