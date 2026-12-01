import React, { useState } from 'react';
import { PlayerProfile } from '../types';
import {
  createInitialStoryState,
  generateNextChapter,
  getAptitudeDisplayName,
  getAptitudeMeta,
  getMaTinhPenalty,
  resolveFinalEnding,
  StoryChoice,
} from '../data/storyEngine';
import {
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
  Star,
  Gift,
  MessageSquare,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TopDownBossArena, BattleVictoryStats } from './TopDownBossArena';
import {
  getUnitFiveElement,
  FIVE_ELEMENT_META,
  getElementAdvantage,
  FiveElement,
  suggestBestComboSquads,
} from '../data/combatSkills';
import { getPetArt, getGuArt, getCharacterAvatar } from '../utils/petAssets';
import {
  getUpcomingBreakthroughArtifact,
  modifyBreakthroughItem,
  computeCurrentStamina,
  getStageStaminaCost,
} from '../data/realmSystem';

interface StoryViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

const STAGE_NAMES = [
  'Thanh Vân Ngoại Môn',
  'Sơn Động Tàn Tích',
  'Hắc Phong Cốc',
  'Vạn Bảo Phường Thị',
  'Tam Vương Truyền Thừa',
  'Bạch Cốt Sơn Động',
  'Nghĩa Thiên Sơn',
  'Chân Dương Lâu',
  'Vạn Kiếm Trũng',
  'Cửu U Ma Điện',
  'Túc Mệnh Thiên Đình',
  'Cửu Thiên Lôi Kiếp',
];

function getStageRequiredCp(stageNum: number): number {
  const table = [1050, 1380, 1750, 2150, 2600, 3100, 3650, 4250, 4950, 5750, 6600, 7550];
  if (stageNum <= table.length) return table[stageNum - 1];
  return 7550 + (stageNum - 12) * 950;
}

export const StoryView: React.FC<StoryViewProps> = ({ profile, setProfile, addToast }) => {
  const story = profile.story || createInitialStoryState();
  const currentStage = story.chapters_completed + 1;
  const [selectedStageNum, setSelectedStageNum] = useState<number>(currentStage);
  const [chapter, setChapter] = useState(() => generateNextChapter(profile, currentStage));
  const [lastOutcome, setLastOutcome] = useState<string | null>(null);
  const [lastEarnedStars, setLastEarnedStars] = useState<number>(0);
  const [duelState, setDuelState] = useState<'map' | 'dialogue' | 'fighting' | 'won' | 'lost'>('map');
  const [dialogueStep, setDialogueStep] = useState<number>(0);
  const [showChronicle, setShowChronicle] = useState(false);
  const [swapStorySlot, setSwapStorySlot] = useState<number | null>(null);

  const isReplayingCleared = selectedStageNum < currentStage;
  const stageStarsMap = story.stage_stars || {};
  const starClaimsMap = story.stage_star_rewards_claimed || {};
  const selectedStageStars = stageStarsMap[selectedStageNum] || 0;
  const playerAvatar = getCharacterAvatar(profile.faction, profile.avatar_id);

  const handleSelectStageNode = (stageNum: number) => {
    if (stageNum > currentStage) return;
    setSelectedStageNum(stageNum);
    setChapter(generateNextChapter(profile, stageNum));
    setDuelState('map');
  };

  const staminaInfo = computeCurrentStamina(profile);
  const stageStaminaCost = getStageStaminaCost(selectedStageNum);

  const handleStartDialogue = () => {
    const fresh = computeCurrentStamina(profile);
    if (fresh.current < stageStaminaCost) {
      addToast(
        `⚠️ Không đủ Thể Lực! Ải ${selectedStageNum} cần ${stageStaminaCost} ⚡ (hiện có ${fresh.current}/${fresh.max}). Hãy vào Bế Quan Pomodoro (+5 ⚡ mỗi 5p) để hồi siêu tốc!`
      );
      return;
    }
    setDialogueStep(0);
    setDuelState('dialogue');
  };

  const handleEnterCombatWithStamina = () => {
    const nowMs = Date.now();
    const fresh = computeCurrentStamina(profile, nowMs);
    if (fresh.current < stageStaminaCost) {
      addToast(
        `⚠️ Không đủ Thể Lực (${fresh.current}/${stageStaminaCost} ⚡)! Hãy vào Bế Quan Pomodoro để hồi Thể Lực!`
      );
      setDuelState('map');
      return;
    }
    setProfile((prev) => {
      const cur = computeCurrentStamina(prev, nowMs);
      return {
        ...prev,
        stamina: Math.max(0, cur.current - stageStaminaCost),
        stamina_updated_at: nowMs,
      };
    });
    setDuelState('fighting');
  };

  const handleClaimStarMilestone = (starTier: 1 | 2 | 3) => {
    const claimKey = `${selectedStageNum}-${starTier}`;
    if (selectedStageStars < starTier || starClaimsMap[claimKey]) return;

    confetti({ particleCount: starTier === 3 ? 160 : 90, spread: 80, origin: { y: 0.5 } });
    const drops = chapter.drops;
    let extraMsg = '';

    setProfile((prev) => {
      const curStory = prev.story || createInitialStoryState();
      const nextClaims = { ...(curStory.stage_star_rewards_claimed || {}), [claimKey]: true };
      const nextInv = { ...prev.inventory };
      const curBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
      const nextBag = { ...curBag };
      let nextExp = prev.tu_vi_exp;
      let nextTickets = prev.free_gacha_tickets || 0;

      if (starTier === 1) {
        nextExp += drops.tuViExpGain;
        if (prev.faction === 'NguThu') nextBag[drops.petFoodKey] = (nextBag[drops.petFoodKey] || 0) + 1;
        else nextInv[drops.guFoodKey] = (nextInv[drops.guFoodKey] || 0) + 1;
        extraMsg = `+${drops.tuViExpGain} Tu Vi (${drops.tuViItemName}) & +1 ${prev.faction === 'NguThu' ? drops.petFoodName : drops.guFoodName}`;
      } else if (starTier === 2) {
        nextInv.linh_thach += 80;
        nextInv.nguyen_thach += 80;
        if (prev.faction === 'NguThu') nextBag.chu_qua = (nextBag.chu_qua || 0) + 2;
        else nextInv.food_thien_nien_doc = (nextInv.food_thien_nien_doc || 0) + 2;
        extraMsg = `+80 ${currencyLabel} & +2 ${prev.faction === 'NguThu' ? '🍑 Chu Quả Ngàn Năm' : '☠️ Thiên Niên Độc Thảo'}`;
      } else {
        nextTickets += 1;
        extraMsg = `+1 🎟️ Vé Quay Miễn Phí`;
      }

      let nextProfile: PlayerProfile = {
        ...prev,
        tu_vi_exp: nextExp,
        free_gacha_tickets: nextTickets,
        inventory: nextInv,
        pet_food_bag: nextBag,
        story: {
          ...curStory,
          stage_star_rewards_claimed: nextClaims,
        },
      };

      if (starTier === 3) {
        const nextArt = getUpcomingBreakthroughArtifact(prev);
        if (nextArt) {
          nextProfile = modifyBreakthroughItem(nextProfile, nextArt.id, 1);
          extraMsg += ` & +1 ${nextArt.icon} ${nextArt.name}`;
        }
        nextProfile = modifyBreakthroughItem(nextProfile, 'tay_tuy_linh_dich', 1);
        extraMsg += ` & +1 🌿 Tẩy Tủy Linh Dịch`;
      }

      return nextProfile;
    });

    addToast(`⭐ Đã mở Rương Quà ${starTier} Sao (Ải ${selectedStageNum}): ${extraMsg}!`);
  };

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

  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';

  const aptitude = getAptitudeMeta(profile.aptitude_tier);
  const aptitudeName = getAptitudeDisplayName(profile.faction, profile.aptitude_tier);

  const isEndingReached = story.destiny_points >= 100;
  const finalEnding = isEndingReached ? resolveFinalEnding(profile) : null;

  const mapStartStage = Math.max(1, currentStage - 2);
  const visibleStages = Array.from({ length: 6 }, (_, i) => mapStartStage + i);

  const bossArt =
    chapter.boss.faction === 'NguThu'
      ? getPetArt(chapter.boss.unitName)
      : getGuArt(chapter.boss.unitName);
  const bossElement = getUnitFiveElement(chapter.boss.unitName, chapter.boss.faction);
  const bossElMeta = FIVE_ELEMENT_META[bossElement];
  const counterBossElement = (
    ['Kim', 'Moc', 'Tho', 'Thuy', 'Hoa'] as FiveElement[]
  ).find((e) => FIVE_ELEMENT_META[e].counters === bossElement)!;
  const counterBossMeta = FIVE_ELEMENT_META[counterBossElement];

  const activeStoryPreset: 1 | 2 | 3 = profile.active_squad_preset || 1;

  const handleSwitchStoryPreset = (targetSlot: 1 | 2 | 3) => {
    if (targetSlot === activeStoryPreset) return;
    const curIds = isNguThu
      ? profile.active_pets.slice(0, 3).map((p) => p.id)
      : profile.active_gus.slice(0, 3).map((g) => g.id);

    setProfile((prev) => {
      const nextPresets: Record<number, string[]> = {
        ...(prev.squad_presets || {}),
        [activeStoryPreset]: curIds,
      };
      const targetIds = nextPresets[targetSlot];
      if (!targetIds || targetIds.length === 0) {
        nextPresets[targetSlot] = curIds;
        return { ...prev, active_squad_preset: targetSlot, squad_presets: nextPresets };
      }
      const idSet = new Set(targetIds);
      if (prev.faction === 'NguThu') {
        const all = [...prev.active_pets, ...(prev.pet_storage || [])];
        const loaded = targetIds
          .map((id) => all.find((u) => u.id === id))
          .filter((u): u is NonNullable<typeof u> => Boolean(u));
        if (loaded.length === 0) {
          return { ...prev, active_squad_preset: targetSlot, squad_presets: nextPresets };
        }
        return {
          ...prev,
          active_squad_preset: targetSlot,
          squad_presets: nextPresets,
          active_pets: loaded,
          pet_storage: all.filter((u) => !idSet.has(u.id)),
        };
      } else {
        const all = [...prev.active_gus, ...(prev.gu_storage || [])];
        const loaded = targetIds
          .map((id) => all.find((u) => u.id === id))
          .filter((u): u is NonNullable<typeof u> => Boolean(u));
        if (loaded.length === 0) {
          return { ...prev, active_squad_preset: targetSlot, squad_presets: nextPresets };
        }
        return {
          ...prev,
          active_squad_preset: targetSlot,
          squad_presets: nextPresets,
          active_gus: loaded,
          gu_storage: all.filter((u) => !idSet.has(u.id)),
        };
      }
    });
    setSwapStorySlot(null);
    addToast(`🔄 Đã chuyển sang [Đội ${targetSlot}${targetSlot === 1 ? ' • Chính' : ' • Phụ'}]!`);
  };

  const handleAutoSuggestStorySquad = () => {
    const allUnits = isNguThu
      ? [...profile.active_pets, ...(profile.pet_storage || [])].map((p) => ({
          id: p.id,
          name: p.name || p.species,
          atk: p.atk,
          def: p.def,
          hp: p.max_hp,
          cp: Math.floor(p.max_hp / 2 + p.atk * 3 + p.def * 2 + p.spd * 2),
        }))
      : [...profile.active_gus, ...(profile.gu_storage || [])].map((g) => ({
          id: g.id,
          name: g.name,
          atk: g.atk_bonus,
          def: g.def_bonus,
          hp: g.hp_bonus,
          cp: Math.floor(g.hp_bonus / 2 + g.atk_bonus * 3 + g.def_bonus * 2 + g.chuyen * 50),
        }));
    const best = suggestBestComboSquads(allUnits, profile.faction, 3)[0];
    if (!best) return;
    const idSet = new Set(best.unitIds);
    setProfile((prev) => {
      if (prev.faction === 'NguThu') {
        const all = [...prev.active_pets, ...(prev.pet_storage || [])];
        return {
          ...prev,
          active_pets: best.unitIds
            .map((id) => all.find((u) => u.id === id))
            .filter((u): u is NonNullable<typeof u> => Boolean(u)),
          pet_storage: all.filter((u) => !idSet.has(u.id)),
        };
      } else {
        const all = [...prev.active_gus, ...(prev.gu_storage || [])];
        return {
          ...prev,
          active_gus: best.unitIds
            .map((id) => all.find((u) => u.id === id))
            .filter((u): u is NonNullable<typeof u> => Boolean(u)),
          gu_storage: all.filter((u) => !idSet.has(u.id)),
        };
      }
    });
    setSwapStorySlot(null);
    addToast(
      `✨ Đã tự động xếp đội hình Combo tối ưu (${
        best.comboLabels.length > 0 ? best.comboLabels.join(' • ') : `⚔️ ${best.totalCp} CP`
      })!`
    );
  };

  const handleSwapStorySquad = (slotIdx: number, storageIdx: number) => {
    if (isNguThu) {
      setProfile((prev) => {
        const active = [...prev.active_pets];
        const storage = [...(prev.pet_storage || [])];
        const chosen = storage[storageIdx];
        if (!chosen) return prev;
        if (slotIdx < active.length) {
          const displaced = active[slotIdx];
          active[slotIdx] = chosen;
          storage[storageIdx] = displaced;
        } else if (active.length < 3) {
          active.push(chosen);
          storage.splice(storageIdx, 1);
        }
        return { ...prev, active_pets: active, pet_storage: storage };
      });
    } else {
      setProfile((prev) => {
        const active = [...prev.active_gus];
        const storage = [...(prev.gu_storage || [])];
        const chosen = storage[storageIdx];
        if (!chosen) return prev;
        if (slotIdx < active.length) {
          const displaced = active[slotIdx];
          active[slotIdx] = chosen;
          storage[storageIdx] = displaced;
        } else if (active.length < 3) {
          active.push(chosen);
          storage.splice(storageIdx, 1);
        }
        return { ...prev, active_gus: active, gu_storage: storage };
      });
    }
    setSwapStorySlot(null);
    addToast(`🔄 Đã cập nhật đội hình Cốt Truyện tại Trận ${slotIdx + 1}!`);
  };

  const tayTuyCount = profile.breakthrough_items?.tay_tuy_linh_dich || 0;
  const maPenalty = getMaTinhPenalty(story.ma_tinh);

  // Tịnh Tâm Trừ Ma (giảm -15 Ma Tính bằng 1 Tẩy Tủy Linh Dịch)
  const handlePurifyMaTinh = () => {
    if (story.ma_tinh <= 0) {
      addToast('✨ Đạo tâm đang hoàn toàn thanh tịnh, không có Ma Khí!');
      return;
    }
    if (tayTuyCount < 1) {
      addToast('⚠️ Cần 1 🌿 Tẩy Tủy Linh Dịch (hoặc hoàn thành phiên Bế Quan 25p để tự trừ -5 Ma Tính)!');
      return;
    }
    setProfile((prev) => {
      const curStory = prev.story || createInitialStoryState();
      const updated = modifyBreakthroughItem(prev, 'tay_tuy_linh_dich', -1);
      return {
        ...updated,
        story: {
          ...curStory,
          ma_tinh: Math.max(0, curStory.ma_tinh - 15),
          dao_tam: curStory.dao_tam + 8,
        },
      };
    });
    addToast('🪷 Tịnh Tâm Trừ Ma thành công! Giảm -15 Ma Tính & tăng +8 Đạo Tâm!');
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
        inv.linh_thach = Math.max(0, inv.linh_thach + choice.deltas.stones);
        inv.nguyen_thach = Math.max(0, inv.nguyen_thach + choice.deltas.stones);
      }

      let nextProfile: PlayerProfile = {
        ...prev,
        tu_vi_exp: prev.tu_vi_exp + (choice.deltas.exp || 0),
        free_gacha_tickets: (prev.free_gacha_tickets || 0) + (choice.deltas.tickets || 0),
        inventory: inv,
        story: nextStory,
      };
      if (choice.deltas.tay_tuy) {
        nextProfile = modifyBreakthroughItem(nextProfile, 'tay_tuy_linh_dich', choice.deltas.tay_tuy);
      }
      if (choice.deltas.huyet_chau) {
        nextProfile = modifyBreakthroughItem(nextProfile, 'huyet_tinh_ma_chau', choice.deltas.huyet_chau);
      }

      const nextStageNum = nextStory.chapters_completed + 1;
      setSelectedStageNum(nextStageNum);
      setChapter(generateNextChapter(nextProfile, nextStageNum));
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
      setSelectedStageNum(1);
      setChapter(generateNextChapter(nextProfile, 1));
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
            }}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center gap-1 transition"
          >
            <ScrollText className="w-3.5 h-3.5 text-amber-300" /> Nhật Ký ({story.chronicle.length})
          </button>
        </div>
      </div>

      {/* Cảnh Báo Hình Phạt Ma Tính (khi Ma Tính >= 30) */}
      {maPenalty.level > 0 && (
        <div className="rounded-2xl border border-rose-500/60 bg-gradient-to-r from-rose-950/70 via-[#1a0812] to-rose-950/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div className="space-y-0.5">
            <div className="text-xs font-black text-rose-300">{maPenalty.badge} (Ma Tính: {story.ma_tinh})</div>
            <p className="text-[11px] text-rose-200/90">{maPenalty.desc}</p>
            <p className="text-[10px] text-slate-300">
              💡 Hoàn thành 1 phiên <strong>Bế Quan 25p</strong> tự động trừ <strong>-5 Ma Tính</strong>, hoặc dùng 1 Tẩy Tủy Linh Dịch để Tịnh Tâm ngay.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePurifyMaTinh}
            className="px-3 py-1.5 rounded-xl bg-emerald-600/80 hover:bg-emerald-500 text-white text-xs font-bold transition shrink-0"
          >
            🪷 Tịnh Tâm (-15 Ma Tính • 1 🌿)
          </button>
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
      ) : duelState === 'dialogue' ? (
        /* =============================================================== */
        /* 2.5. KHUNG ĐỐI THOẠI TRƯỚC KHI VÀO ẢI (ĐỊCH - TA IMMERSIVE)     */
        /* =============================================================== */
        (() => {
          const lines = chapter.preBattleDialogue;
          const line = lines[dialogueStep] || lines[0];
          const isPlayerSpeaking = line.speaker === 'player';
          const isLastLine = dialogueStep >= lines.length - 1;

          return (
            <div className="relative rounded-2xl border border-amber-500/45 overflow-hidden bg-[#060d0c] shadow-2xl">
              <img
                src={isNguThu ? '/assets/arena-thanh-van.jpg' : '/assets/arena-hac-phong.jpg'}
                alt="Khung đối thoại"
                className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#040908] via-[#06100e]/70 to-[#040908]/80 pointer-events-none" />

              <div className="relative z-10 p-5 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    {chapter.title} • Đối Thoại Trước Trận ({dialogueStep + 1}/{lines.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleEnterCombatWithStamina}
                    className="px-3 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white text-[11px] font-bold transition"
                  >
                    Bỏ Qua &amp; Khai Chiến (-{stageStaminaCost} ⚡)
                  </button>
                </div>

                {/* Cốt truyện tự sinh mở màn */}
                <div className="rounded-xl border border-amber-500/25 bg-black/55 px-4 py-2.5 text-xs text-slate-300 italic leading-relaxed">
                  📜 {chapter.narrative}
                </div>

                {/* Hai Chân Dung Đứng Đối Đầu Nhau */}
                <div className="flex items-end justify-between gap-4 px-2 sm:px-8 pt-2">
                  {/* Nhân vật người chơi (Trái) */}
                  <div
                    className={`flex flex-col items-center transition-all duration-300 ${
                      isPlayerSpeaking ? 'scale-105 opacity-100' : 'scale-95 opacity-55'
                    }`}
                  >
                    <div
                      className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 bg-black shadow-xl ${
                        isPlayerSpeaking
                          ? 'border-cyan-400 shadow-cyan-500/35'
                          : 'border-slate-700'
                      }`}
                    >
                      <img
                        src={playerAvatar.src}
                        style={playerAvatar.filter ? { filter: playerAvatar.filter } : undefined}
                        alt={profile.username}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-cyan-950/90 border border-cyan-500/50 text-[11px] font-bold text-cyan-200">
                      {profile.username}
                    </span>
                  </div>

                  <div className="text-amber-400/70 font-black text-lg pb-12">⚔️ VS</div>

                  {/* Boss Ải (Phải) */}
                  <div
                    className={`flex flex-col items-center transition-all duration-300 ${
                      !isPlayerSpeaking ? 'scale-105 opacity-100' : 'scale-95 opacity-55'
                    }`}
                  >
                    <div
                      className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 bg-black shadow-xl ${
                        !isPlayerSpeaking
                          ? 'border-rose-400 shadow-rose-500/35'
                          : 'border-slate-700'
                      }`}
                    >
                      <img
                        src={bossArt.src}
                        style={bossArt.filter ? { filter: bossArt.filter } : undefined}
                        alt={chapter.boss.bossName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/50 text-[11px] font-bold text-rose-200">
                      {chapter.boss.bossName}
                    </span>
                  </div>
                </div>

                {/* Khung Lời Thoại Visual Novel */}
                <div
                  className={`rounded-2xl border-2 p-4 bg-black/80 backdrop-blur-md space-y-3 ${
                    isPlayerSpeaking ? 'border-cyan-400/60' : 'border-rose-400/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-black uppercase tracking-wider ${
                        isPlayerSpeaking ? 'text-cyan-300' : 'text-rose-300'
                      }`}
                    >
                      {isPlayerSpeaking ? `✨ ${line.name} (Ta)` : `👹 ${line.name} (Địch)`}
                    </span>
                  </div>
                  <p className="text-sm text-white leading-relaxed font-medium">
                    "{line.text}"
                  </p>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setDuelState('map')}
                      className="px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-900/80 text-slate-300 text-xs font-bold hover:bg-slate-800 transition"
                    >
                      Quay Lại Bản Đồ
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (isLastLine) handleEnterCombatWithStamina();
                        else setDialogueStep((s) => s + 1);
                      }}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 text-xs font-black shadow-lg transition flex items-center gap-1.5"
                    >
                      {isLastLine ? (
                        <>
                          <Swords className="w-4 h-4" /> KHAI CHIẾN NGAY (-{stageStaminaCost} ⚡)!
                        </>
                      ) : (
                        <>Tiếp Tục ▸</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()
      ) : duelState === 'fighting' ? (
        /* =============================================================== */
        /* 3. ĐẤU TRƯỜNG KHIÊU CHIẾN TOP-DOWN 60FPS                        */
        /* =============================================================== */
        <TopDownBossArena
          profile={profile}
          boss={chapter.boss}
          onVictory={(stats?: BattleVictoryStats) => {
            const todayKey = new Date().toISOString().slice(0, 10);
            const rules = chapter.starRules;
            const drops = chapter.drops;

            // Tính số sao đạt được (1★ / 2★ / 3★) theo điều kiện độ khó của ải!
            let earnedStars = 1;
            if (stats) {
              if (stats.deaths === 0 && stats.turnsUsed <= rules.maxTurns2Star) {
                earnedStars = 2;
              }
              if (
                stats.deaths === 0 &&
                stats.turnsUsed <= rules.maxTurns3Star &&
                stats.minHpRatio * 100 >= rules.minHpPct3Star
              ) {
                earnedStars = 3;
              }
            } else {
              earnedStars = 2;
            }
            setLastEarnedStars(earnedStars);

            setProfile((prev) => {
              const isSameDay = prev.daily_quests_date === todayKey;
              const curStory = prev.story || createInitialStoryState();
              const prevBest = curStory.stage_stars?.[selectedStageNum] || 0;
              const nextStars = {
                ...(curStory.stage_stars || {}),
                [selectedStageNum]: Math.max(prevBest, earnedStars),
              };
              const nextInv = {
                ...prev.inventory,
                linh_thach: prev.inventory.linh_thach + drops.stones,
                nguyen_thach: prev.inventory.nguyen_thach + drops.stones,
              };
              const curBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
              const nextBag = { ...curBag };

              // Rơi thức ăn riêng cho Linh Thú (Tu Sĩ) hoặc Cổ Trùng (Cổ Sư)!
              if (prev.faction === 'NguThu') {
                nextBag[drops.petFoodKey] = (nextBag[drops.petFoodKey] || 0) + drops.petFoodQty;
              } else {
                nextInv[drops.guFoodKey] = (nextInv[drops.guFoodKey] || 0) + drops.guFoodQty;
              }

              let nextProf: PlayerProfile = {
                ...prev,
                tu_vi_exp: prev.tu_vi_exp + drops.tuViExpGain,
                inventory: nextInv,
                pet_food_bag: nextBag,
                daily_quests_date: todayKey,
                daily_wins_today: (isSameDay ? prev.daily_wins_today || 0 : 0) + 1,
                daily_sessions_today: isSameDay ? prev.daily_sessions_today || 0 : 0,
                daily_quests_claimed: isSameDay ? prev.daily_quests_claimed || [] : [],
                story: {
                  ...curStory,
                  stage_stars: nextStars,
                },
              };
              // 50% cơ hội rớt thêm 1 Huyết Tinh Ma Châu khi hạ Boss Ải
              if (Math.random() < 0.5) {
                nextProf = modifyBreakthroughItem(nextProf, 'huyet_tinh_ma_chau', 1);
              }
              return nextProf;
            });

            const foodDropText = isNguThu
              ? `+${drops.petFoodQty} ${drops.petFoodName}`
              : `+${drops.guFoodQty} ${drops.guFoodName}`;

            if (isReplayingCleared) {
              setDuelState('map');
              addToast(
                `⭐ Tái chiến Ải ${selectedStageNum} đạt ${earnedStars}/3 Sao! Nhận ${drops.tuViItemName} (+${drops.tuViExpGain} Tu Vi) & ${foodDropText}!`
              );
            } else {
              setDuelState('won');
              addToast(
                `🏆 Phá Ải ${selectedStageNum} đạt ${earnedStars}/3 Sao! Rơi ${drops.tuViItemName} (+${drops.tuViExpGain} Tu Vi) & ${foodDropText}!`
              );
            }
          }}
          onDefeat={() => {
            const actualLoss = Math.max(1, Math.round(stageStaminaCost * 0.4));
            const refund = Math.max(0, stageStaminaCost - actualLoss);
            if (refund > 0) {
              const nowMs = Date.now();
              setProfile((prev) => {
                const cur = computeCurrentStamina(prev, nowMs);
                return {
                  ...prev,
                  stamina: cur.current + refund,
                  stamina_updated_at: nowMs,
                };
              });
            }
            setDuelState('lost');
            addToast(
              `💀 Bại trận trước ${chapter.boss.bossName}! Đã hoàn lại +${refund} ⚡ Thể Lực (chỉ trừ ${actualLoss} ⚡ = 40%).`
            );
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
                <CheckCircle2 className="w-4 h-4" /> ĐÃ PHÁ ẢI {selectedStageNum} ({'⭐'.repeat(lastEarnedStars || 1)}) — CHỌN NHÁNH ĐẠO ĐỒ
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

              {/* Bản đồ đường ải Zig-Zag tự sinh uốn lượn chân thực theo địa hình núi non */}
              {(() => {
                // Tọa độ X/Y không đều (tự sinh cố định theo stageNum để đường đi uốn lượn tự nhiên)
                const nodeCoords = visibleStages.map((stageNum, i) => {
                  const xPct = 9 + i * 16.4 + (((stageNum * 17) % 5) - 2) * 0.9;
                  const zigBase = i % 2 === 0 ? 30 : 68;
                  const jitter = (((stageNum * 29) % 15) - 7);
                  const yPct = Math.max(22, Math.min(76, zigBase + jitter));
                  return { stageNum, xPct, yPct };
                });

                // Tạo đường cong SVG nối mượt các đỉnh zig-zag
                const pathD = nodeCoords
                  .map((pt, idx) => {
                    const x = pt.xPct * 10;
                    const y = pt.yPct * 2.2;
                    if (idx === 0) return `M ${x} ${y}`;
                    const prev = nodeCoords[idx - 1];
                    const px = prev.xPct * 10;
                    const py = prev.yPct * 2.2;
                    const cx = (px + x) / 2;
                    return `C ${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
                  })
                  .join(' ');

                return (
                  <div className="relative w-full h-[220px] rounded-xl border border-amber-500/20 bg-black/35 overflow-hidden">
                    {/* Đường mòn núi non SVG uốn lượn */}
                    <svg
                      viewBox="0 0 1000 220"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                    >
                      <path
                        d={pathD}
                        fill="none"
                        stroke="rgba(245, 158, 11, 0.25)"
                        strokeWidth="10"
                        strokeLinecap="round"
                      />
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="3"
                        strokeDasharray="8 6"
                        strokeLinecap="round"
                        opacity="0.85"
                      />
                    </svg>

                    {nodeCoords.map(({ stageNum, xPct, yPct }) => {
                      const isCleared = stageNum < currentStage;
                      const isCurrent = stageNum === currentStage;
                      const isSelected = stageNum === selectedStageNum;
                      const reqCp = getStageRequiredCp(stageNum);
                      const stageLabel = STAGE_NAMES[(stageNum - 1) % STAGE_NAMES.length];
                      const stars = stageStarsMap[stageNum] || 0;

                      return (
                        <div
                          key={stageNum}
                          style={{
                            left: `${xPct}%`,
                            top: `${yPct}%`,
                            transform: 'translate(-50%, -50%)',
                          }}
                          className="absolute z-10 flex flex-col items-center text-center"
                        >
                          <button
                            type="button"
                            disabled={stageNum > currentStage}
                            onClick={() => handleSelectStageNode(stageNum)}
                            className={`w-12 h-12 rounded-2xl border-2 flex flex-col items-center justify-center transition-all ${
                              isSelected
                                ? 'ring-2 ring-amber-300 scale-110'
                                : ''
                            } ${
                              isCleared
                                ? 'bg-emerald-950/90 border-emerald-400/80 text-emerald-300 shadow-lg cursor-pointer hover:scale-110'
                                : isCurrent
                                ? 'bg-gradient-to-b from-amber-500/35 to-red-950/90 border-amber-300 text-amber-200 shadow-xl shadow-amber-500/30 cursor-pointer hover:scale-115 animate-pulse'
                                : 'bg-black/80 border-slate-700 text-slate-500 cursor-not-allowed'
                            }`}
                            title={
                              stageNum <= currentStage
                                ? `Chọn Ải ${stageNum}: ${stageLabel}`
                                : `Chưa mở khóa (${reqCp} CP)`
                            }
                          >
                            {isCleared ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            ) : isCurrent ? (
                              <Swords className="w-5 h-5 text-amber-300" />
                            ) : (
                              <Lock className="w-4 h-4 text-slate-600" />
                            )}
                            <span className="text-[9px] font-black leading-none mt-0.5">Ải {stageNum}</span>
                          </button>

                          {/* Hiển thị 3 Sao đánh giá ngay dưới nút ải */}
                          {(isCleared || stars > 0) && (
                            <div className="flex items-center gap-0.5 mt-0.5 bg-black/75 px-1.5 py-0.2 rounded-full border border-amber-500/30">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-2.5 h-2.5 ${
                                    stars >= s
                                      ? 'text-amber-400 fill-amber-400'
                                      : 'text-slate-600'
                                  }`}
                                />
                              ))}
                            </div>
                          )}

                          <span
                            className={`text-[9px] font-bold mt-0.5 px-1.5 rounded bg-black/70 max-w-[92px] truncate ${
                              isSelected || isCurrent
                                ? 'text-amber-200'
                                : isCleared
                                ? 'text-emerald-300'
                                : 'text-slate-500'
                            }`}
                          >
                            {stageLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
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
                BOSS ẢI {selectedStageNum}
              </span>
            </div>

            {/* Boss Stats, Vật Phẩm Rơi Ra & Điều Kiện 1-2-3 Sao */}
            <div className="flex-1 text-center md:text-left space-y-2.5">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <h3 className="text-base font-black text-amber-100">{chapter.boss.bossName}</h3>
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-rose-950/80 border border-rose-500/40 text-rose-300 font-semibold">
                  {chapter.boss.bossRealm}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-amber-950/80 border border-amber-500/40 text-amber-300 font-bold">
                  ⭐ Đạt: {selectedStageStars}/3 Sao
                </span>
              </div>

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

              {/* Thông Tin Vật Phẩm Rơi Ra Của Ải */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 text-[11px] space-y-1">
                <div className="font-bold text-emerald-300 flex items-center justify-center md:justify-start gap-1.5">
                  <Gift className="w-3.5 h-3.5" />
                  Vật Phẩm Rơi Ra Khi Thắng Ải {selectedStageNum}:
                </div>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-black/55 border border-amber-500/35 text-amber-200 font-semibold">
                    {chapter.drops.tuViItemName} (+{chapter.drops.tuViExpGain} Tu Vi)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/55 border border-cyan-500/35 text-cyan-200 font-semibold">
                    {isNguThu
                      ? `${chapter.drops.petFoodName} x${chapter.drops.petFoodQty}`
                      : `${chapter.drops.guFoodName} x${chapter.drops.guFoodQty}`}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/55 border border-slate-700 text-slate-300 font-mono">
                    +{chapter.drops.stones} {currencyLabel}
                  </span>
                </div>
              </div>

              {/* Điều Kiện & 3 Rương Quà Mốc 1★ / 2★ / 3★ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
                {[
                  {
                    tier: 1 as const,
                    cond: 'Chiến thắng ải',
                    reward: `Đan Tu Vi & Thức ăn`,
                  },
                  {
                    tier: 2 as const,
                    cond: `≤ ${chapter.starRules.maxTurns2Star} lượt • 0 tử trận`,
                    reward: `+80 Thạch & x2 Thức ăn`,
                  },
                  {
                    tier: 3 as const,
                    cond: `≤ ${chapter.starRules.maxTurns3Star} lượt • HP ≥ ${chapter.starRules.minHpPct3Star}%`,
                    reward: `🎟️ 1 Vé Quay & Bảo Vật Đột Phá`,
                  },
                ].map((m) => {
                  const unlocked = selectedStageStars >= m.tier;
                  const claimed = Boolean(starClaimsMap[`${selectedStageNum}-${m.tier}`]);
                  return (
                    <button
                      key={m.tier}
                      type="button"
                      disabled={!unlocked || claimed}
                      onClick={() => handleClaimStarMilestone(m.tier)}
                      className={`p-2 rounded-xl border text-left transition ${
                        claimed
                          ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300 opacity-75'
                          : unlocked
                          ? 'border-amber-400 bg-amber-500/20 text-amber-100 hover:brightness-110 animate-pulse cursor-pointer'
                          : 'border-slate-800 bg-black/45 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-black">
                        <span>{'⭐'.repeat(m.tier)} Quà {m.tier} Sao</span>
                        <span>{claimed ? '✅ Đã nhận' : unlocked ? '🎁 Nhận!' : '🔒'}</span>
                      </div>
                      <div className="text-[9px] opacity-85 mt-0.5">{m.cond}</div>
                      <div className="text-[9px] text-amber-300 font-bold mt-0.5 truncate">{m.reward}</div>
                    </button>
                  );
                })}
              </div>

              {duelState === 'lost' && (
                <div className="text-[11px] text-rose-300 flex items-center justify-center md:justify-start gap-1.5 pt-1">
                  <Skull className="w-3.5 h-3.5" />
                  <span>Vừa bại trận! Hãy Bế Quan Pomodoro hoặc cho Linh Thú/Cổ Trùng ăn để mạnh hơn!</span>
                </div>
              )}
              {!canBeatComfortably && duelState !== 'lost' && (
                <div className="text-[11px] text-amber-300/90 flex items-center justify-center md:justify-start gap-1">
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  <span>Chiến lực đang thấp hơn Boss — chú ý Ngũ Hành Khắc Hệ (+30%) hoặc tu luyện thêm!</span>
                </div>
              )}
            </div>

            {/* Big Action Button */}
            <div className="shrink-0 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={handleStartDialogue}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs shadow-xl shadow-amber-500/25 flex items-center gap-2 transition transform active:scale-95"
              >
                <Swords className="w-4 h-4" />
                <span>
                  {isReplayingCleared
                    ? `TÁI CHIẾN ẢI ${selectedStageNum} (SĂN 3★)`
                    : duelState === 'lost'
                    ? 'TÁI CHIẾN ẢI NÀY'
                    : `KHIÊU CHIẾN ẢI ${selectedStageNum}`}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-[10px] text-amber-300/90 font-mono font-bold">
                Tiêu hao: -{stageStaminaCost} ⚡ Thể Lực (Thua chỉ trừ 40% • Hiện có: {staminaInfo.current}/{staminaInfo.max})
              </span>
              <span className="text-[10px] text-slate-400">
                Đối thoại Địch – Ta ➔ Đấu trường World Art 3v3
              </span>
            </div>
          </div>

          {/* =============================================================== */}
          {/* BẢNG NGŨ HÀNH KHẮC CHẾ & CHỌN ĐỘI HÌNH TRỰC TIẾP TRONG CỐT TRUYỆN */}
          {/* =============================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Bảng Khắc Chế Hệ Ngũ Hành */}
            <div className="lg:col-span-5 rounded-2xl border border-cyan-500/30 bg-[#071216]/90 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-cyan-200">
                  ☯️ Bảng Khắc Chế Ngũ Hành ({isNguThu ? 'Linh Thú' : 'Cổ Trùng'})
                </h4>
                <span className="text-[10px] font-bold text-emerald-300">Khắc +30% • Bị Khắc -15%</span>
              </div>

              {/* Vòng Ngũ Giác Ngũ Hành Tương Khắc (5 đỉnh chuẩn: Kim -> Mộc -> Thổ -> Thủy -> Hỏa -> Kim) */}
              {(() => {
                const orderedEls: FiveElement[] = ['Kim', 'Moc', 'Tho', 'Thuy', 'Hoa'];
                // 5 đỉnh ngũ giác đều trên viewBox 260x180 (tâm cx=130, cy=94, bán kính R=66)
                const cx = 130;
                const cy = 94;
                const R = 64;
                const verts = orderedEls.map((el, idx) => {
                  const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
                  return {
                    el,
                    meta: FIVE_ELEMENT_META[el],
                    x: cx + R * Math.cos(angle),
                    y: cy + R * Math.sin(angle),
                  };
                });

                const nodeColorHex: Record<FiveElement, { fill: string; stroke: string; text: string }> = {
                  Kim: { fill: '#422006', stroke: '#fbbf24', text: '#fde68a' },
                  Moc: { fill: '#064e3b', stroke: '#34d399', text: '#a7f3d0' },
                  Tho: { fill: '#451a03', stroke: '#f59e0b', text: '#fed7aa' },
                  Thuy: { fill: '#0c4a6e', stroke: '#38bdf8', text: '#bae6fd' },
                  Hoa: { fill: '#4c0519', stroke: '#fb7185', text: '#fecdd3' },
                };

                return (
                  <div className="rounded-xl bg-black/55 border border-slate-800/90 py-1 px-2 flex justify-center">
                    <svg viewBox="0 0 260 184" className="w-full max-w-[260px] h-[156px] select-none">
                      <defs>
                        <marker
                          id="nhArrowGold"
                          viewBox="0 0 10 10"
                          refX="8"
                          refY="5"
                          markerWidth="5.5"
                          markerHeight="5.5"
                          orient="auto-start-reverse"
                        >
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24" />
                        </marker>
                        <marker
                          id="nhArrowCounter"
                          viewBox="0 0 10 10"
                          refX="8"
                          refY="5"
                          markerWidth="6.5"
                          markerHeight="6.5"
                          orient="auto-start-reverse"
                        >
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
                        </marker>
                      </defs>

                      {/* Vòng tròn nền Ngũ Hành mờ */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={R}
                        fill="none"
                        stroke="rgba(251, 191, 36, 0.14)"
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />

                      {/* 5 cạnh mũi tên theo chiều kim đồng hồ: Kim -> Mộc -> Thổ -> Thủy -> Hỏa -> Kim */}
                      {verts.map((from, idx) => {
                        const to = verts[(idx + 1) % 5];
                        const dx = to.x - from.x;
                        const dy = to.y - from.y;
                        const dist = Math.hypot(dx, dy);
                        const pad = 24;
                        const sx = from.x + (dx / dist) * pad;
                        const sy = from.y + (dy / dist) * pad;
                        const ex = to.x - (dx / dist) * pad;
                        const ey = to.y - (dy / dist) * pad;
                        const isCounterEdge = from.el === counterBossElement && to.el === bossElement;
                        return (
                          <line
                            key={`${from.el}-${to.el}`}
                            x1={sx}
                            y1={sy}
                            x2={ex}
                            y2={ey}
                            stroke={isCounterEdge ? '#34d399' : '#f59e0b'}
                            strokeWidth={isCounterEdge ? 2.8 : 1.7}
                            strokeOpacity={isCounterEdge ? 1 : 0.72}
                            markerEnd={isCounterEdge ? 'url(#nhArrowCounter)' : 'url(#nhArrowGold)'}
                          />
                        );
                      })}

                      {/* Tâm Ngũ Hành */}
                      <text
                        x={cx}
                        y={cy - 3}
                        textAnchor="middle"
                        fill="#fde68a"
                        fontSize="10"
                        fontWeight="900"
                        opacity="0.85"
                      >
                        NGŨ HÀNH
                      </text>
                      <text
                        x={cx}
                        y={cy + 10}
                        textAnchor="middle"
                        fill="#34d399"
                        fontSize="8.5"
                        fontWeight="700"
                      >
                        +30% / -15%
                      </text>

                      {/* 5 Đỉnh Hệ (Mỗi hệ xuất hiện đúng 1 lần duy nhất!) */}
                      {verts.map(({ el, meta, x, y }) => {
                        const colors = nodeColorHex[el];
                        const isBossEl = el === bossElement;
                        const isCounterEl = el === counterBossElement;
                        return (
                          <g key={el} transform={`translate(${x}, ${y})`}>
                            {(isBossEl || isCounterEl) && (
                              <circle
                                r="22.5"
                                fill="none"
                                stroke={isCounterEl ? '#34d399' : '#f43f5e'}
                                strokeWidth="2.2"
                                strokeDasharray={isCounterEl ? 'none' : '4 2'}
                              />
                            )}
                            <circle
                              r="19"
                              fill={colors.fill}
                              stroke={isCounterEl ? '#34d399' : isBossEl ? '#f43f5e' : colors.stroke}
                              strokeWidth={isCounterEl || isBossEl ? 2.2 : 1.5}
                            />
                            <text y="-2" textAnchor="middle" fontSize="11">
                              {meta.icon}
                            </text>
                            <text
                              y="11"
                              textAnchor="middle"
                              fill={colors.text}
                              fontSize="8.5"
                              fontWeight="800"
                            >
                              {meta.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                );
              })()}

              <div className="flex items-center justify-between text-[11px] bg-black/45 rounded-xl px-3 py-2 border border-slate-800">
                <span className="text-slate-300">
                  Boss Ải {selectedStageNum}:{' '}
                  <strong className="text-rose-300">
                    {bossElMeta.icon} Hệ {bossElMeta.label}
                  </strong>
                </span>
                <span className="text-emerald-300 font-bold">
                  Nên dùng: {counterBossMeta.icon} Hệ {counterBossMeta.label} (+30%)
                </span>
              </div>
            </div>

            {/* Chọn Đội Hình Xuất Chiến (3 Slot) Ngay Trong Cốt Truyện */}
            <div className="lg:col-span-7 rounded-2xl border border-amber-500/30 bg-[#091210]/90 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-amber-200">
                    ⚔️ Đội Hình Ra Trận
                  </h4>
                  {([1, 2, 3] as const).map((slotNum) => (
                    <button
                      key={slotNum}
                      type="button"
                      onClick={() => handleSwitchStoryPreset(slotNum)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black border transition ${
                        activeStoryPreset === slotNum
                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/50'
                      }`}
                    >
                      Đội {slotNum}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleAutoSuggestStorySquad}
                  className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-600/85 to-cyan-600/85 hover:brightness-110 border border-emerald-300/50 text-white text-[10px] font-black transition"
                >
                  ✨ Đề Xuất Combo
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[0, 1, 2].map((slotIdx) => {
                  const slotLabel =
                    slotIdx === 0 ? 'Tiền Phong' : slotIdx === 1 ? 'Trung Quân' : 'Hậu Vệ';
                  const unit = isNguThu ? profile.active_pets[slotIdx] : profile.active_gus[slotIdx];
                  const unitName = unit ? unit.name : null;
                  const unitArt = unit
                    ? isNguThu
                      ? getPetArt(unit.name, unit.evolution_stage)
                      : getGuArt(unit.name, unit.evolution_stage)
                    : null;
                  const unitEl = unitName
                    ? getUnitFiveElement(unitName, isNguThu ? 'NguThu' : 'CoSu')
                    : null;
                  const unitElMeta = unitEl ? FIVE_ELEMENT_META[unitEl] : null;
                  const adv = unitEl ? getElementAdvantage(unitEl, bossElement) : null;

                  return (
                    <div
                      key={slotIdx}
                      className={`rounded-xl border p-2 flex flex-col justify-between gap-1.5 ${
                        swapStorySlot === slotIdx
                          ? 'border-amber-400 bg-amber-950/35'
                          : 'border-slate-800 bg-black/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px]">
                        <span className="font-bold text-slate-400">Trận {slotIdx + 1} • {slotLabel}</span>
                        {adv && adv.mult > 1 && (
                          <span className="text-emerald-300 font-black">⚡ +30%</span>
                        )}
                        {adv && adv.mult < 1 && (
                          <span className="text-rose-400 font-black">⚠️ -15%</span>
                        )}
                      </div>

                      {unit && unitArt && unitElMeta ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={unitArt.src}
                            style={unitArt.filter ? { filter: unitArt.filter } : undefined}
                            alt={unit.name}
                            className="w-9 h-9 rounded-lg object-cover border border-white/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-white truncate">{unit.name}</div>
                            <div className="text-[9px] text-slate-300">
                              {unitElMeta.icon} {unitElMeta.label}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-500 py-2 text-center">Trống</div>
                      )}

                      <button
                        type="button"
                        onClick={() => setSwapStorySlot(swapStorySlot === slotIdx ? null : slotIdx)}
                        className="w-full py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200 text-[10px] font-bold transition"
                      >
                        {swapStorySlot === slotIdx ? 'Đóng Chọn ▲' : '🔄 Đổi Từ Kho'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Ngăn chọn nhanh từ Kho cho Slot đang chọn */}
              {swapStorySlot !== null && (
                <div className="rounded-xl border border-amber-500/40 bg-black/65 p-2.5 space-y-2">
                  <div className="text-[10px] font-bold text-amber-200">
                    Chọn {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} từ Kho để đưa vào Trận {swapStorySlot + 1}:
                  </div>
                  {(() => {
                    const bench = isNguThu ? profile.pet_storage || [] : profile.gu_storage || [];
                    if (bench.length === 0) {
                      return (
                        <div className="text-[10px] text-slate-400">
                          Kho dự bị đang trống! Hãy quay thêm tại Tụ Bảo Bồn.
                        </div>
                      );
                    }
                    return (
                      <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                        {bench.map((b, bIdx) => {
                          const bEl = getUnitFiveElement(b.name, isNguThu ? 'NguThu' : 'CoSu');
                          const bMeta = FIVE_ELEMENT_META[bEl];
                          const bAdv = getElementAdvantage(bEl, bossElement);
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => handleSwapStorySquad(swapStorySlot, bIdx)}
                              className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1.5 transition ${
                                bAdv.mult > 1
                                  ? 'border-emerald-400/70 bg-emerald-950/50 text-emerald-100 hover:bg-emerald-900/60'
                                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/50'
                              }`}
                            >
                              <span>{bMeta.icon}</span>
                              <span>{b.name}</span>
                              {bAdv.mult > 1 && <span className="text-emerald-300 text-[9px]">+30%</span>}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
