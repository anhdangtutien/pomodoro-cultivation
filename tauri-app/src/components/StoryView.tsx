import React, { useState } from 'react';
import { PlayerProfile, StoryPath } from '../types';
import {
  createInitialStoryState,
  generateNextChapter,
  getAptitudeDisplayName,
  getAptitudeMeta,
  getMaTinhPenalty,
  getResolvedStoryPath,
  getStageChapterCoord,
  getStageSituation,
  getStageTreeBranches,
  resolveFinalEnding,
  STAGES_PER_CHAPTER,
  STORY_CHAPTER_ARCS,
  STORY_PATH_META,
  TOTAL_STORY_ARCS,
  TOTAL_STORY_CHAPTERS,
  TOTAL_STORY_STAGES,
} from '../data/storyEngine';
import {
  Flame,
  Compass,
  RefreshCw,
  Crown,
  Swords,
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
  getAssistPetAura,
  getUnitFiveElement,
  FIVE_ELEMENT_META,
  getElementAdvantage,
  FiveElement,
  suggestBestComboSquads,
  COMBAT_CLASS_META,
  getUnitCombatClass,
} from '../data/combatSkills';
import { getPetArt, getGuArt, getCharacterAvatar } from '../utils/petAssets';
import {
  getUpcomingBreakthroughArtifact,
  getMajorBreakthroughOdds,
  getOwnedBreakthroughItemCount,
  modifyBreakthroughItem,
  computeCurrentStamina,
  getStageStaminaCost,
  getTodayAutoBattleCharges,
  consumeAutoBattleCharge,
  TIME_REVERSAL_ITEM_ID,
  getRealmInfo,
  getSlotUnlockRequirement,
} from '../data/realmSystem';

function getRewardChipTooltip(
  itemLabel: string,
  profile: PlayerProfile
): { isSpecial: boolean; title: string; desc: string } {
  const upcomingArt = getUpcomingBreakthroughArtifact(profile);
  if (
    upcomingArt &&
    (itemLabel.includes(upcomingArt.name) ||
      itemLabel.includes('Đột Phá') ||
      itemLabel.includes('Xá Lợi') ||
      itemLabel.includes('Kiếp Ấn') ||
      itemLabel.includes('Nguyên Tinh') ||
      itemLabel.includes('Tôn Giả Lệnh') ||
      itemLabel.includes('Cổ Thai') ||
      itemLabel.includes('Trúc Cơ Đan') ||
      itemLabel.includes('Kim Đan') ||
      itemLabel.includes('Ngưng Anh') ||
      itemLabel.includes('Hóa Thần') ||
      itemLabel.includes('Phá Hư') ||
      itemLabel.includes('Hợp Thể') ||
      itemLabel.includes('Đại Thừa') ||
      itemLabel.includes('Tị Lôi') ||
      itemLabel.includes('Tiên Đế Ấn'))
  ) {
    const odds = getMajorBreakthroughOdds(upcomingArt.fromMajorTier);
    const owned = getOwnedBreakthroughItemCount(profile, upcomingArt.id);
    return {
      isSpecial: true,
      title: `${upcomingArt.icon} ${upcomingArt.name} (Đang có: ${owned})`,
      desc: `${upcomingArt.desc} Dùng đột phá lên ${upcomingArt.targetRealmName}: cần tối thiểu ${odds.minRequired} cái (${odds.baseChancePct}% thành công), mỗi cái góp thêm +${odds.bonusPerExtraPct}% tỉ lệ!`,
    };
  }
  if (itemLabel.includes('Tẩy Tủy')) {
    const owned = profile.breakthrough_items?.tay_tuy_linh_dich || 0;
    return {
      isSpecial: true,
      title: `🌿 Tẩy Tủy Linh Dịch (Đang có: ${owned})`,
      desc: 'Dùng tại mục Nhân Vật để nâng bậc Tư Chất / Linh Căn (tăng tốc độ nhận Tu Vi) hoặc Tịnh Tâm trừ ngay -15 Ma Tính.',
    };
  }
  if (itemLabel.includes('Huyết Châu')) {
    const owned = profile.breakthrough_items?.huyet_tinh_ma_chau || 0;
    return {
      isSpecial: true,
      title: `🩸 Huyết Tinh Ma Châu (Đang có: ${owned})`,
      desc: 'Bảo châu quý dùng làm nguyên liệu luyện hóa / đột phá Cổ Trùng & Linh Thú bậc cao và gia tăng tỉ lệ thăng cấp.',
    };
  }
  if (itemLabel.includes('Vé Quay')) {
    const owned = profile.free_gacha_tickets || 0;
    return {
      isSpecial: true,
      title: `🎟️ Vé Triệu Hồi Miễn Phí (Đang có: ${owned})`,
      desc: 'Dùng tại Tụ Bảo Bồn (Gacha) để quay chiêu mộ Cổ Trùng / Linh Thú mới (có cơ hội trúng SSR & UR Chí Tôn).',
    };
  }
  if (itemLabel.includes('Chu Quả') || itemLabel.includes('Độc Thảo') || itemLabel.includes('Thức Ăn')) {
    return {
      isSpecial: true,
      title: `🍽️ Thức Ăn Thượng Hạng`,
      desc: 'Cho Linh Thú / Cổ Trùng ăn để tăng nhanh EXP thăng tiểu cảnh giới và cộng mạnh Công / Thủ / HP.',
    };
  }
  if (itemLabel.includes('Tu Vi')) {
    return {
      isSpecial: false,
      title: '✨ Điểm Tu Vi',
      desc: 'Tích lũy Tu Vi để đạt viên mãn cảnh giới hiện tại và mở khóa đột phá lên bậc tiếp theo.',
    };
  }
  if (itemLabel.includes('Thạch')) {
    return {
      isSpecial: false,
      title: profile.faction === 'NguThu' ? '💎 Linh Thạch' : '💎 Nguyên Thạch',
      desc: 'Tiền tệ tu hành dùng mua đan dược, thức ăn, vé quay và bồi dưỡng đội hình.',
    };
  }
  if (itemLabel.includes('Đạo Tâm')) {
    return {
      isSpecial: false,
      title: '💚 Đạo Tâm',
      desc: 'Gia tăng thiên hướng Chính Đạo, giúp ổn định tâm cảnh và định hướng Đại Kết Cục Chính Đạo.',
    };
  }
  if (itemLabel.includes('Cơ Duyên')) {
    return {
      isSpecial: false,
      title: '🧭 Cơ Duyên',
      desc: 'Gia tăng thiên hướng Kỳ Đạo, tích lũy khí vận và định hướng Đại Kết Cục Kỳ Đạo.',
    };
  }
  if (itemLabel.includes('Ma Tính')) {
    return {
      isSpecial: false,
      title: '🔥 Ma Tính',
      desc: 'Gia tăng thiên hướng Ma Đạo. Lưu ý: Ma Tính ≥ 30 sẽ kích hoạt Ma Khí Xâm Thực (-DEF, mất HP/lượt nhưng +ATK; có thể Tịnh Tâm để giảm).',
    };
  }
  return {
    isSpecial: false,
    title: itemLabel,
    desc: 'Phần thưởng nhận được khi đánh thắng ải theo nhánh này.',
  };
}

interface StoryViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

export const StoryView: React.FC<StoryViewProps> = ({ profile, setProfile, addToast }) => {
  const story = profile.story || createInitialStoryState();
  const lockedPath = getResolvedStoryPath(story);
  const completedPaths = story.completed_paths || [];
  const chaptersCleared = Math.min(TOTAL_STORY_STAGES, story.chapters_completed || 0);
  const currentStage = Math.min(TOTAL_STORY_STAGES, chaptersCleared + 1);
  const isCampaignCompleted = chaptersCleared >= TOTAL_STORY_STAGES;
  const currentCoord = getStageChapterCoord(currentStage);
  const unlockedMaxChapter = Math.min(TOTAL_STORY_ARCS, Math.floor(chaptersCleared / STAGES_PER_CHAPTER) + 1);
  const [viewChapter, setViewChapter] = useState<number>(currentCoord.chapterNum);
  const [selectedStageNum, setSelectedStageNum] = useState<number>(currentStage);
  const selectedCoord = getStageChapterCoord(selectedStageNum);
  const [selectedBranchPath, setSelectedBranchPath] = useState<StoryPath>(
    () => story.path_history?.[currentStage] || lockedPath || 'chinh'
  );
  const [previewPath, setPreviewPath] = useState<StoryPath | null>(
    () => (currentCoord.isChapterStart ? 'chinh' : story.path_history?.[currentStage] || null)
  );
  const [committedBranch, setCommittedBranch] = useState<StoryPath | null>(
    () => (currentCoord.isChapterStart ? 'chinh' : story.path_history?.[currentStage] || null)
  );
  const [committingAnim, setCommittingAnim] = useState<StoryPath | null>(null);
  const [justForkedStage, setJustForkedStage] = useState<number | null>(null);
  const [chapter, setChapter] = useState(() =>
    generateNextChapter(profile, currentStage, story.path_history?.[currentStage] || lockedPath || 'chinh')
  );
  const [lastOutcome, setLastOutcome] = useState<string | null>(null);
  const [duelState, setDuelState] = useState<'map' | 'dialogue' | 'fighting' | 'lost'>('map');
  const [dialogueStep, setDialogueStep] = useState<number>(0);
  const [showChronicle, setShowChronicle] = useState(false);
  const [viewEndingScreen, setViewEndingScreen] = useState(isCampaignCompleted);
  const [swapStorySlot, setSwapStorySlot] = useState<number | 'assist' | null>(null);

  const isReplayingCleared = selectedStageNum <= chaptersCleared;
  const stageStarsMap = story.stage_stars || {};
  const starClaimsMap = story.stage_star_rewards_claimed || {};
  const selectedStageStars = stageStarsMap[selectedStageNum] || 0;
  const playerAvatar = getCharacterAvatar(profile.faction, profile.avatar_id);

  // Chọn xem trước 1 nhánh (chưa xóa 2 nhánh kia — chỉ xóa khi nhấn Khiêu Chiến!)
  const handlePreviewBranch = (path: StoryPath) => {
    if (committingAnim || currentCoord.isChapterStart) return;
    if (committedBranch) {
      setSelectedStageNum(currentStage);
      setViewChapter(currentCoord.chapterNum);
      setSelectedBranchPath(committedBranch);
      setChapter(generateNextChapter(profile, currentStage, committedBranch));
      setDuelState('map');
      return;
    }
    setSelectedStageNum(currentStage);
    setViewChapter(currentCoord.chapterNum);
    setSelectedBranchPath(path);
    setPreviewPath(path);
    setChapter(generateNextChapter(profile, currentStage, path));
    setDuelState('map');
  };

  const handleSelectStageNode = (stageNum: number, pathOverride?: StoryPath) => {
    if (!isCampaignCompleted && stageNum > currentStage) return;
    const targetCoord = getStageChapterCoord(stageNum);
    setViewChapter(targetCoord.chapterNum);
    const isClearedStage = stageNum <= chaptersCleared;
    if (isClearedStage) {
      const chosen = story.path_history?.[stageNum] || pathOverride || 'chinh';
      setSelectedStageNum(stageNum);
      setSelectedBranchPath(chosen);
      setChapter(generateNextChapter(profile, stageNum, chosen));
      setDuelState('map');
      return;
    }
    if (!targetCoord.isChapterStart && pathOverride) {
      handlePreviewBranch(pathOverride);
    } else {
      setSelectedStageNum(stageNum);
      setChapter(generateNextChapter(profile, stageNum, 'chinh'));
      setDuelState('map');
    }
  };

  const handleSelectArcTab = (chapterNum: number) => {
    if (chapterNum > unlockedMaxChapter) return;
    setViewChapter(chapterNum);
    const arc = STORY_CHAPTER_ARCS[chapterNum - 1];
    const targetStage =
      !isCampaignCompleted && currentCoord.chapterNum === chapterNum ? currentStage : arc.startStage;
    handleSelectStageNode(targetStage);
  };

  const staminaInfo = computeCurrentStamina(profile);
  const stageStaminaCost = getStageStaminaCost(selectedStageNum);

  const handleStartDialogue = () => {
    if (committingAnim) return;
    const fresh = computeCurrentStamina(profile);
    if (fresh.current < stageStaminaCost) {
      addToast(
        `⚠️ Không đủ Thể Lực! Chương ${selectedCoord.chapterNum} • Ải ${selectedCoord.stageInChapter} cần ${stageStaminaCost} ⚡ (hiện có ${fresh.current}/${fresh.max}). Hãy vào Bế Quan Pomodoro (+5 ⚡ mỗi 5p) để hồi siêu tốc!`
      );
      return;
    }

    // Khi nhấn Khiêu Chiến tại ải phân nhánh chưa chốt: chạy hiệu ứng rẽ sang nhánh đang chọn & xóa 2 nhánh kia rồi mới vào trận!
    if (!selectedCoord.isChapterStart && !isReplayingCleared && !isCampaignCompleted && !committedBranch) {
      if (!previewPath) {
        addToast('⚠️ Hãy chọn 1 trong 3 đạo (Chính / Kỳ / Ma) trước khi khiêu chiến!');
        return;
      }
      const targetPath = previewPath;
      setCommittingAnim(targetPath);
      window.setTimeout(() => {
        setCommittedBranch(targetPath);
        setCommittingAnim(null);
        setDialogueStep(0);
        setDuelState('dialogue');
      }, 420);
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

  const progressPct = Math.round((chaptersCleared / TOTAL_STORY_CHAPTERS) * 100);
  const finalEnding = isCampaignCompleted ? resolveFinalEnding(profile) : null;
  const currentStageSituation = getStageSituation(selectedStageNum, profile);
  const currentStageBranches = getStageTreeBranches(selectedStageNum, profile);

  const bossArt = chapter.boss.bossPortrait
    ? { src: chapter.boss.bossPortrait, filter: undefined }
    : chapter.boss.faction === 'NguThu'
    ? getPetArt(chapter.boss.unitName)
    : getGuArt(chapter.boss.unitName);
  const bossElement = getUnitFiveElement(chapter.boss.unitName, chapter.boss.faction);
  const bossElMeta = FIVE_ELEMENT_META[bossElement];
  const counterBossElement = (
    ['Kim', 'Moc', 'Tho', 'Thuy', 'Hoa'] as FiveElement[]
  ).find((e) => FIVE_ELEMENT_META[e].counters === bossElement)!;
  const counterBossMeta = FIVE_ELEMENT_META[counterBossElement];

  const { maxSlots: storyMaxSlots, assistUnlocked: storyAssistUnlocked } = getRealmInfo(profile);
  const activeStoryPreset: 1 | 2 | 3 = profile.active_squad_preset || 1;

  const handleSwitchStoryPreset = (targetSlot: 1 | 2 | 3) => {
    if (targetSlot === activeStoryPreset) return;
    const curIds = isNguThu
      ? profile.active_pets.slice(0, storyMaxSlots).map((p) => p.id)
      : profile.active_gus.slice(0, storyMaxSlots).map((g) => g.id);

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
      if (prev.faction === 'NguThu') {
        const all = [...prev.active_pets, ...(prev.pet_storage || [])];
        const loaded = targetIds
          .map((id) => all.find((u) => u.id === id))
          .filter((u): u is NonNullable<typeof u> => Boolean(u))
          .slice(0, storyMaxSlots);
        if (loaded.length === 0) {
          return { ...prev, active_squad_preset: targetSlot, squad_presets: nextPresets };
        }
        const loadedIds = new Set(loaded.map((u) => u.id));
        return {
          ...prev,
          active_squad_preset: targetSlot,
          squad_presets: nextPresets,
          active_pets: loaded,
          pet_storage: all.filter((u) => !loadedIds.has(u.id)),
        };
      } else {
        const all = [...prev.active_gus, ...(prev.gu_storage || [])];
        const loaded = targetIds
          .map((id) => all.find((u) => u.id === id))
          .filter((u): u is NonNullable<typeof u> => Boolean(u))
          .slice(0, storyMaxSlots);
        if (loaded.length === 0) {
          return { ...prev, active_squad_preset: targetSlot, squad_presets: nextPresets };
        }
        const loadedIds = new Set(loaded.map((u) => u.id));
        return {
          ...prev,
          active_squad_preset: targetSlot,
          squad_presets: nextPresets,
          active_gus: loaded,
          gu_storage: all.filter((u) => !loadedIds.has(u.id)),
        };
      }
    });
    setSwapStorySlot(null);
    addToast(`🔄 Đã chuyển sang [Đội ${targetSlot}${targetSlot === 1 ? ' • Chính' : ' • Phụ'}]!`);
  };

  const handleAutoSuggestStorySquad = () => {
    const allUnits = isNguThu
      ? [
          ...profile.active_pets,
          ...(profile.assist_pet ? [profile.assist_pet] : []),
          ...(profile.pet_storage || []),
        ].map((p) => ({
          id: p.id,
          name: p.name || p.species,
          rarity: p.rarity,
          atk: p.atk,
          def: p.def,
          hp: p.max_hp,
          cp: Math.floor(p.max_hp / 2 + p.atk * 3 + p.def * 2 + p.spd * 2),
        }))
      : [
          ...profile.active_gus,
          ...(profile.assist_gu ? [profile.assist_gu] : []),
          ...(profile.gu_storage || []),
        ].map((g) => ({
          id: g.id,
          name: g.name,
          rarity: g.rarity,
          atk: g.atk_bonus,
          def: g.def_bonus,
          hp: g.hp_bonus,
          cp: Math.floor(g.hp_bonus / 2 + g.atk_bonus * 3 + g.def_bonus * 2 + g.chuyen * 50),
        }));
    const best = suggestBestComboSquads(allUnits, profile.faction, storyMaxSlots)[0];
    if (!best) return;
    const cappedUnitIds = best.unitIds.slice(0, storyMaxSlots);
    const effectiveAssistId = storyAssistUnlocked ? best.assistId : null;
    const takenIds = new Set([...cappedUnitIds, ...(effectiveAssistId ? [effectiveAssistId] : [])]);
    setProfile((prev) => {
      if (prev.faction === 'NguThu') {
        const all = [
          ...prev.active_pets,
          ...(prev.assist_pet ? [prev.assist_pet] : []),
          ...(prev.pet_storage || []),
        ];
        return {
          ...prev,
          active_pets: cappedUnitIds
            .map((id) => all.find((u) => u.id === id))
            .filter((u): u is NonNullable<typeof u> => Boolean(u)),
          assist_pet: effectiveAssistId ? all.find((u) => u.id === effectiveAssistId) || null : null,
          pet_storage: all.filter((u) => !takenIds.has(u.id)),
        };
      } else {
        const all = [
          ...prev.active_gus,
          ...(prev.assist_gu ? [prev.assist_gu] : []),
          ...(prev.gu_storage || []),
        ];
        return {
          ...prev,
          active_gus: cappedUnitIds
            .map((id) => all.find((u) => u.id === id))
            .filter((u): u is NonNullable<typeof u> => Boolean(u)),
          assist_gu: effectiveAssistId ? all.find((u) => u.id === effectiveAssistId) || null : null,
          gu_storage: all.filter((u) => !takenIds.has(u.id)),
        };
      }
    });
    setSwapStorySlot(null);
    const assistMsg = storyAssistUnlocked && best.assistName ? ` • Phụ Trợ: ${best.assistName}` : '';
    addToast(
      `✨ Đã tự động xếp đội hình tối ưu (${
        best.comboLabels.length > 0 ? best.comboLabels.join(' • ') : `⚔️ ${best.totalCp} CP`
      }${assistMsg})!`
    );
  };

  const handleSwapStorySquad = (slotIdx: number, storageIdx: number) => {
    if (slotIdx >= storyMaxSlots) {
      addToast(`🔒 Vị Trận ${slotIdx + 1} mở khóa ở ${getSlotUnlockRequirement(slotIdx, profile.faction).label}!`);
      return;
    }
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
        } else if (active.length < storyMaxSlots) {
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
        } else if (active.length < storyMaxSlots) {
          active.push(chosen);
          storage.splice(storageIdx, 1);
        }
        return { ...prev, active_gus: active, gu_storage: storage };
      });
    }
    setSwapStorySlot(null);
    addToast(`🔄 Đã cập nhật đội hình Cốt Truyện tại Trận ${slotIdx + 1}!`);
  };

  const handleSwapStoryAssist = (storageIdx: number) => {
    if (!storyAssistUnlocked) {
      addToast(`🔒 Vị Trận Phụ Trợ mở khóa ở ${getSlotUnlockRequirement('assist', profile.faction).label}!`);
      return;
    }
    if (isNguThu) {
      setProfile((prev) => {
        const storage = [...(prev.pet_storage || [])];
        const chosen = storage[storageIdx];
        if (!chosen) return prev;
        if (prev.assist_pet) storage[storageIdx] = prev.assist_pet;
        else storage.splice(storageIdx, 1);
        return { ...prev, assist_pet: chosen, pet_storage: storage };
      });
      addToast('✨ Đã gắn Linh Thú vào Trận Vị Phụ Trợ!');
    } else {
      setProfile((prev) => {
        const storage = [...(prev.gu_storage || [])];
        const chosen = storage[storageIdx];
        if (!chosen) return prev;
        if (prev.assist_gu) storage[storageIdx] = prev.assist_gu;
        else storage.splice(storageIdx, 1);
        return { ...prev, assist_gu: chosen, gu_storage: storage };
      });
      addToast('✨ Đã gắn Cổ Trùng vào Trận Vị Phụ Trợ!');
    }
    setSwapStorySlot(null);
  };

  const handleRemoveStoryAssist = () => {
    if (isNguThu) {
      if (!profile.assist_pet) return;
      setProfile((prev) =>
        prev.assist_pet
          ? { ...prev, assist_pet: null, pet_storage: [prev.assist_pet, ...(prev.pet_storage || [])] }
          : prev
      );
    } else {
      if (!profile.assist_gu) return;
      setProfile((prev) =>
        prev.assist_gu
          ? { ...prev, assist_gu: null, gu_storage: [prev.assist_gu, ...(prev.gu_storage || [])] }
          : prev
      );
    }
    addToast('📦 Đã tháo Trận Vị Phụ Trợ về Kho.');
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

  // Trùng Sinh Kiếp Mới (New Game+ chọn lại cây rẽ mới!)
  const handleReincarnate = () => {
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
    setProfile((prev) => {
      const prevStory = prev.story || createInitialStoryState();
      const prevCompleted = prevStory.completed_paths || [];
      const curPath = getResolvedStoryPath(prevStory);
      const mergedCompleted =
        curPath && !prevCompleted.includes(curPath) ? [...prevCompleted, curPath] : prevCompleted;
      const resetStory = {
        ...createInitialStoryState(),
        completed_paths: mergedCompleted,
      };
      const nextProfile: PlayerProfile = {
        ...prev,
        tu_vi_exp: prev.tu_vi_exp + 300,
        story: resetStory,
      };
      setSelectedStageNum(1);
      setSelectedBranchPath('chinh');
      setPreviewPath('chinh');
      setCommittedBranch('chinh');
      setJustForkedStage(null);
      setChapter(generateNextChapter(nextProfile, 1));
      setDuelState('map');
      return nextProfile;
    });
    setViewEndingScreen(false);
    setLastOutcome(null);
    addToast('🔄 Trùng Sinh Kiếp Mới (+300 Tu Vi)! Bắt đầu lại từ Ải 1 Khởi Nguyên!');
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

        <div className="flex items-center gap-2.5 flex-wrap">
          {lockedPath ? (
            <span
              className={`text-[11px] font-black px-2.5 py-1 rounded-lg border ${STORY_PATH_META[lockedPath].badgeClass}`}
            >
              {STORY_PATH_META[lockedPath].icon} Chủ Đạo: {STORY_PATH_META[lockedPath].shortName}
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-amber-500/40 bg-amber-950/50 text-amber-200">
              🌳 Rẽ 3 Nhánh Mỗi Ải
            </span>
          )}

          {/* Tiến độ Chương & Ải (10 Ải / Chương • 3 Chương) */}
          <div
            className="flex items-center gap-2"
            title={`Tổng tiến độ: ${chaptersCleared}/${TOTAL_STORY_STAGES} Ải (10 Ải = 1 Chương)`}
          >
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <div className="w-24 h-2 rounded-full bg-black/80 border border-amber-500/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-amber-300 font-bold">
              {isCampaignCompleted
                ? `Chương 3/3 • 10/10 Ải`
                : `Chương ${currentCoord.chapterNum}/${TOTAL_STORY_ARCS} • Ải ${Math.max(
                    0,
                    chaptersCleared - (currentCoord.chapterNum - 1) * STAGES_PER_CHAPTER
                  )}/${STAGES_PER_CHAPTER}`}
            </span>
          </div>

          <span
            className="text-[10px] font-mono px-2 py-1 rounded-lg bg-slate-900/90 border border-slate-700 text-cyan-300"
            title="Số nhánh trong 3 đại hướng (Chính Đạo / Kỳ Đạo / Ma Đạo) bạn đã từng phá đảo"
          >
            Tam Đạo: {completedPaths.length}/3
          </span>

          {isCampaignCompleted && !viewEndingScreen && (
            <button
              type="button"
              onClick={() => setViewEndingScreen(true)}
              className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 flex items-center gap-1 shadow transition hover:brightness-110"
            >
              <Crown className="w-3.5 h-3.5" /> Đại Kết Cục
            </button>
          )}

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
            story.chronicle.map((entry) => {
              const eCoord = getStageChapterCoord(entry.chapter);
              const cleanTitle = entry.title.replace(/^Chương\s+\d+\s*[:•]\s*/i, '');
              return (
                <div key={entry.id} className="p-2.5 rounded-xl bg-black/45 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-amber-200">
                      Ch.{eCoord.chapterNum} • Ải {eCoord.stageInChapter}: {cleanTitle}
                    </span>
                    <span className="text-slate-400">{entry.choiceText}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1">{entry.outcome}</p>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. ĐẠI KẾT CỤC (KHI HOÀN THÀNH 10/10 CHƯƠNG & HẠ BOSS CUỐI)       */}
      {/* ================================================================= */}
      {isCampaignCompleted && viewEndingScreen && finalEnding ? (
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

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-cyan-500/40 text-[11px] text-cyan-200 font-bold">
            🏆 Tam Đạo Đã Chinh Phục: {completedPaths.length}/3 nhánh (
            {(['chinh', 'ky', 'ma'] as const)
              .map((p) => `${STORY_PATH_META[p].icon}${completedPaths.includes(p) ? '✓' : '·'}`)
              .join(' ')}
            )
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setViewEndingScreen(false)}
              className="px-5 py-2.5 rounded-xl border border-slate-600 bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-xs transition"
            >
              🗺️ Quay Lại Bản Đồ (Tái Chiến 3 Chương)
            </button>
            <button
              type="button"
              onClick={handleReincarnate}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-2 hover:brightness-110 transition shadow-lg"
            >
              <RefreshCw className="w-4 h-4" /> Trùng Sinh Kiếp Mới (Chọn Ngã Rẽ Khác • +300 Tu Vi)
            </button>
          </div>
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
          onConsumeAutoBattle={() => {
            const tk = new Date().toISOString().slice(0, 10);
            if (getTodayAutoBattleCharges(profile, tk) <= 0) {
              addToast('⚠️ Đã hết lượt AI Tự Đánh hôm nay (5 lần/ngày)! Hãy tự đánh tay hoặc học 25p để nhận +2 lượt!');
              return false;
            }
            setProfile((prev) => consumeAutoBattleCharge(prev, tk) || prev);
            return true;
          }}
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
              return;
            }

            // Phá ải mới -> Tự động hoàn thành ải, cấp thưởng nhánh đã chọn & bung 1 -> 3 nhánh cho ải kế tiếp!
            const clearedNum = selectedStageNum;
            const clearedCoord = getStageChapterCoord(clearedNum);
            const branchUsed: StoryPath | null =
              !clearedCoord.isChapterStart ? committedBranch || selectedBranchPath : null;
            const chosenNode = branchUsed
              ? getStageTreeBranches(clearedNum, profile).find((b) => b.path === branchUsed)
              : null;
            const nodeBonus = chosenNode?.bonusRewards;
            const nextChaptersCount = Math.min(TOTAL_STORY_STAGES, chaptersCleared + 1);
            const willReachEnding = nextChaptersCount >= TOTAL_STORY_STAGES;
            const completedChapterArc =
              clearedCoord.isChapterBoss && nextChaptersCount < TOTAL_STORY_STAGES;

            setProfile((prev) => {
              const curStory = prev.story || createInitialStoryState();
              const prevCleared = Math.min(TOTAL_STORY_STAGES, curStory.chapters_completed || 0);
              const nextChapters = Math.min(TOTAL_STORY_STAGES, prevCleared + 1);
              const nextHistory: Record<number, StoryPath> = {
                ...(curStory.path_history || {}),
                ...(branchUsed ? { [clearedNum]: branchUsed } : {}),
              };
              const resolvedDom =
                getResolvedStoryPath({ ...curStory, path_history: nextHistory, chapters_completed: nextChapters }) ||
                branchUsed ||
                'chinh';
              const prevCompleted = curStory.completed_paths || [];
              const nextCompleted =
                nextChapters >= TOTAL_STORY_STAGES && !prevCompleted.includes(resolvedDom)
                  ? [...prevCompleted, resolvedDom]
                  : prevCompleted;

              const inv = { ...prev.inventory };
              const curBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
              const nextBag = { ...curBag };

              if (nodeBonus?.stones) {
                inv.linh_thach = Math.max(0, inv.linh_thach + nodeBonus.stones);
                inv.nguyen_thach = Math.max(0, inv.nguyen_thach + nodeBonus.stones);
              }
              if (nodeBonus?.foodQty) {
                if (prev.faction === 'NguThu') {
                  nextBag.chu_qua = (nextBag.chu_qua || 0) + nodeBonus.foodQty;
                } else {
                  inv.food_thien_nien_doc = (inv.food_thien_nien_doc || 0) + nodeBonus.foodQty;
                }
              }

              const arcClearTicketBonus = completedChapterArc ? 3 : 0;
              const arcClearTayTuyBonus = completedChapterArc ? 2 : 0;

              let nextProf: PlayerProfile = {
                ...prev,
                tu_vi_exp: prev.tu_vi_exp + (nodeBonus?.exp || 0),
                free_gacha_tickets:
                  (prev.free_gacha_tickets || 0) + (nodeBonus?.tickets || 0) + arcClearTicketBonus,
                inventory: inv,
                pet_food_bag: nextBag,
                story: {
                  ...curStory,
                  dao_tam: curStory.dao_tam + (nodeBonus?.dao_tam || (clearedCoord.isChapterStart ? 8 : 0)),
                  ma_tinh: curStory.ma_tinh + (nodeBonus?.ma_tinh || 0),
                  co_duyen: curStory.co_duyen + (nodeBonus?.co_duyen || (clearedCoord.isChapterStart ? 6 : 0)),
                  destiny_points: Math.round((nextChapters / TOTAL_STORY_STAGES) * 100),
                  chapters_completed: nextChapters,
                  locked_path: branchUsed ? resolvedDom : curStory.locked_path,
                  path_history: nextHistory,
                  completed_paths: nextCompleted,
                  chronicle: [
                    {
                      id: crypto.randomUUID(),
                      chapter: clearedNum,
                      title: chapter.title,
                      choiceText: chosenNode
                        ? `${STORY_PATH_META[chosenNode.path].icon} ${chosenNode.approachTitle}`
                        : `⚔️ Khai Mở Chương ${clearedCoord.chapterNum}`,
                      outcome: chosenNode
                        ? `${chosenNode.outcomeText} (${chosenNode.rewardTag})`
                        : `Vượt Ải 1 Chương ${clearedCoord.chapterNum}, khai mở 3 ngã rẽ Tam Đạo!`,
                      alignment: branchUsed || 'chinh',
                    },
                    ...curStory.chronicle,
                  ].slice(0, 25),
                },
              };

              const totalTayTuyGain = (nodeBonus?.tay_tuy || 0) + arcClearTayTuyBonus;
              if (totalTayTuyGain > 0) {
                nextProf = modifyBreakthroughItem(nextProf, 'tay_tuy_linh_dich', totalTayTuyGain);
              }
              if (nodeBonus?.huyet_chau) {
                nextProf = modifyBreakthroughItem(nextProf, 'huyet_tinh_ma_chau', nodeBonus.huyet_chau);
              }
              if (nodeBonus?.breakthroughArtifactQty) {
                const upArt = getUpcomingBreakthroughArtifact(prev);
                if (upArt) {
                  nextProf = modifyBreakthroughItem(nextProf, upArt.id, nodeBonus.breakthroughArtifactQty);
                }
              }
              if (nextChapters >= TOTAL_STORY_STAGES && prevCleared < TOTAL_STORY_STAGES) {
                nextProf = modifyBreakthroughItem(nextProf, TIME_REVERSAL_ITEM_ID, 1);
                nextProf = {
                  ...nextProf,
                  story: {
                    ...nextProf.story!,
                    unlocked_ending: curStory.unlocked_ending || 'ConqueredStory',
                  },
                };
              }

              const nextStage = Math.min(TOTAL_STORY_STAGES, nextChapters + 1);
              const nextCoord = getStageChapterCoord(nextStage);
              setViewChapter(nextCoord.chapterNum);
              setSelectedStageNum(nextStage);
              setCommittedBranch(nextCoord.isChapterStart ? 'chinh' : null);
              setPreviewPath(nextCoord.isChapterStart ? 'chinh' : null);
              setSelectedBranchPath('chinh');
              setJustForkedStage(
                nextChapters < TOTAL_STORY_STAGES && !nextCoord.isChapterStart ? nextStage : null
              );
              setChapter(generateNextChapter(nextProf, nextStage, 'chinh'));
              return nextProf;
            });

            const summaryText = chosenNode
              ? `${chosenNode.outcomeText} (${chosenNode.rewardTag})`
              : `Hạ gục ${chapter.boss.bossName} tại Chương ${clearedCoord.chapterNum} • Ải 1 — Cây 3 nhánh Tam Đạo đã khai mở cho Ải 2!`;
            setLastOutcome(summaryText);
            setDuelState('map');

            if (willReachEnding) {
              setViewEndingScreen(true);
              confetti({ particleCount: 240, spread: 120, origin: { y: 0.45 } });
              addToast(
                '👑 CHINH PHỤC CHƯƠNG 3 — ẢI 10 BOSS CUỐI! Nhận +1 ⏳ Quang Âm Nghịch Chuyển Lệnh (mở khóa trong Hồ Sơ Đạo Giả)!'
              );
            } else if (completedChapterArc) {
              confetti({ particleCount: 170, spread: 95, origin: { y: 0.5 } });
              addToast(
                `🎉 HOÀN THÀNH CHƯƠNG ${clearedCoord.chapterNum} (10/10 Ải)! Mở khóa Chương ${
                  clearedCoord.chapterNum + 1
                } • Thưởng thêm +3 🎟️ Vé Quay & +2 🌿 Tẩy Tủy!`
              );
            } else if (chosenNode) {
              addToast(
                `🏆 Phá Chương ${clearedCoord.chapterNum} • Ải ${clearedCoord.stageInChapter} (${STORY_PATH_META[chosenNode.path].shortName}) • Nhận ${chosenNode.rewardTag}!`
              );
            } else {
              addToast(
                `🏆 Phá Chương ${clearedCoord.chapterNum} • Ải 1 (${earnedStars}/3⭐) • Nhận ${drops.tuViItemName} & ${foodDropText}! Ải 2 đã phân 3 nhánh Tam Đạo!`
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
                    <MapPin className="w-3.5 h-3.5" /> Hành Trình Tu Đạo • 10 Ải / Chương • Chỉ Hiện Nhánh Đã Qua &amp; 3 Ngã Rẽ Kế Tiếp
                  </span>
                  <h2 className="text-base font-black text-white mt-0.5">
                    {selectedCoord.isChapterStart
                      ? `Chương ${selectedCoord.chapterNum} • Ải 1 • ${selectedCoord.arc.title} (Chưa Phân Đạo)`
                      : `${chapter.stageName}${
                          committedBranch || previewPath || isReplayingCleared
                            ? ` • ${STORY_PATH_META[committedBranch || previewPath || selectedBranchPath].icon} ${
                                STORY_PATH_META[committedBranch || previewPath || selectedBranchPath].shortName
                              }`
                            : ' • Chọn 1 trong 3 Đạo để xem trước'
                        }`}
                  </h2>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {committedBranch && !currentCoord.isChapterStart && !isReplayingCleared && !isCampaignCompleted && (
                    <button
                      type="button"
                      onClick={() => {
                        setCommittedBranch(null);
                        setCommittingAnim(null);
                      }}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-xl border border-amber-400/50 bg-amber-950/50 hover:bg-amber-900/60 text-amber-200 transition"
                    >
                      ↩️ Đổi Nhánh Khác
                    </button>
                  )}
                  <span className="text-xs font-mono px-3 py-1 rounded-xl bg-black/65 border border-amber-500/35 text-amber-300 font-bold">
                    Chiến Lực: ⚔️ {playerCp.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Thanh chọn 3 Chương (Mỗi Chương gồm 10 Ải) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {STORY_CHAPTER_ARCS.map((arc) => {
                  const lockedArc = arc.chapterNum > unlockedMaxChapter;
                  const clearedInArc = Math.min(
                    STAGES_PER_CHAPTER,
                    Math.max(0, chaptersCleared - (arc.chapterNum - 1) * STAGES_PER_CHAPTER)
                  );
                  const isViewingArc = viewChapter === arc.chapterNum;
                  return (
                    <button
                      key={arc.chapterNum}
                      type="button"
                      disabled={lockedArc}
                      onClick={() => handleSelectArcTab(arc.chapterNum)}
                      className={`text-left rounded-xl border px-3 py-2 transition flex items-center justify-between gap-2 ${
                        lockedArc
                          ? 'border-slate-800 bg-black/35 opacity-55 cursor-not-allowed'
                          : isViewingArc
                          ? 'border-amber-400 bg-amber-950/45 shadow-lg shadow-amber-500/15'
                          : 'border-slate-700/80 bg-black/50 hover:border-amber-400/55'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black text-amber-200 truncate">
                          Chương {arc.chapterNum}: {arc.title}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">{arc.realmHint}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-black shrink-0 ${
                          lockedArc
                            ? 'bg-slate-900 text-slate-500 border border-slate-700'
                            : clearedInArc >= STAGES_PER_CHAPTER
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                            : 'bg-amber-500/20 text-amber-200 border border-amber-400/50'
                        }`}
                      >
                        {lockedArc ? '🔒 Khóa' : `${clearedInArc}/${STAGES_PER_CHAPTER} Ải`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Bản Đồ Cây Lũy Tiến 10 Ải / Chương */}
              {(() => {
                const rowOrder: StoryPath[] = ['chinh', 'ky', 'ma'];
                const treeHeight = 306;
                const rowY: Record<StoryPath, number> = { chinh: 54, ky: 153, ma: 252 };
                const chapterStart = (viewChapter - 1) * STAGES_PER_CHAPTER + 1;
                const chapterEnd = viewChapter * STAGES_PER_CHAPTER;
                const maxStageInChapter =
                  chaptersCleared >= chapterEnd
                    ? chapterEnd
                    : Math.min(chapterEnd, Math.max(chapterStart + 1, currentStage));
                const treeStages = Array.from(
                  { length: maxStageInChapter - chapterStart + 1 },
                  (_, i) => chapterStart + i
                );

                const stepX = 225;
                const treeWidth =
                  treeStages.length <= 2
                    ? 640
                    : Math.max(640, 105 + (treeStages.length - 1) * stepX + 135);

                const colX = (sNum: number) => {
                  const localIdx = sNum - chapterStart;
                  return treeStages.length <= 2
                    ? localIdx === 0
                      ? 105
                      : 455
                    : 105 + localIdx * stepX;
                };

                const getNodeY = (sNum: number, path: StoryPath) =>
                  sNum === chapterStart ? treeHeight / 2 : rowY[path];

                const getHalfWidth = (sNum: number) =>
                  sNum === chapterStart || sNum <= chaptersCleared ? 58 : 110;

                const pathHex: Record<StoryPath, string> = {
                  chinh: '#10b981',
                  ky: '#22d3ee',
                  ma: '#f43f5e',
                };

                return (
                  <div className="w-full overflow-x-auto py-1">
                    <div
                      className="relative mx-auto"
                      style={{ width: `${treeWidth}px`, height: `${treeHeight}px` }}
                    >
                        <svg
                          width={treeWidth}
                          height={treeHeight}
                          viewBox={`0 0 ${treeWidth} ${treeHeight}`}
                          className="absolute inset-0 pointer-events-none"
                        >
                          {treeStages.slice(1).map((sNum) => {
                            const prevStage = sNum - 1;
                            const prevCleared = prevStage <= chaptersCleared;
                            const prevPath: StoryPath =
                              prevStage === chapterStart ? 'ky' : story.path_history?.[prevStage] || 'chinh';
                            const prevHalfW = getHalfWidth(prevStage);
                            const curHalfW = getHalfWidth(sNum);
                            const sx = colX(prevStage) + prevHalfW;
                            const sy = getNodeY(prevStage, prevPath);
                            const tx = colX(sNum) - curHalfW;
                            const cx = (sx + tx) / 2;

                            // Ải đã vượt qua -> chỉ vẽ đúng 1 đường nối giữa 2 mép node đã chọn
                            if (sNum <= chaptersCleared) {
                              const curPath: StoryPath = story.path_history?.[sNum] || 'chinh';
                              const ty = getNodeY(sNum, curPath);
                              return (
                                <g key={`cleared-edge-${prevStage}-to-${sNum}`}>
                                  <path
                                    d={`M ${sx} ${sy} C ${cx} ${sy}, ${cx} ${ty}, ${tx} ${ty}`}
                                    fill="none"
                                    stroke={pathHex[curPath]}
                                    strokeWidth="3.5"
                                    strokeLinecap="round"
                                    opacity="0.92"
                                  />
                                  <circle cx={sx} cy={sy} r="3.5" fill={pathHex[curPath]} />
                                  <circle cx={tx} cy={ty} r="3.5" fill={pathHex[curPath]} />
                                </g>
                              );
                            }

                            // Chưa xong Ải 1: vẽ 1 -> 3 nhánh preview mờ từ Ải 1 tới Ải 2
                            if (!prevCleared) {
                              return rowOrder.map((p) => {
                                const ty = getNodeY(sNum, p);
                                return (
                                  <g key={`preview-edge-${prevStage}-to-${sNum}-${p}`}>
                                    <path
                                      d={`M ${sx} ${sy} C ${cx} ${sy}, ${cx} ${ty}, ${tx} ${ty}`}
                                      fill="none"
                                      stroke="rgba(148,163,184,0.32)"
                                      strokeWidth="2"
                                      strokeDasharray="5 5"
                                    />
                                    <circle cx={sx} cy={sy} r="2.5" fill="rgba(148,163,184,0.5)" />
                                    <circle cx={tx} cy={ty} r="2.5" fill="rgba(148,163,184,0.5)" />
                                  </g>
                                );
                              });
                            }

                            // Đã nhấn Khiêu Chiến & chốt nhánh (committedBranch) -> chỉ giữ lại đúng 1 đường màu nhánh đã chọn
                            if (committedBranch && !committingAnim) {
                              const ty = getNodeY(sNum, committedBranch);
                              return (
                                <g
                                  key={`committed-edge-${prevStage}-to-${sNum}-${committedBranch}`}
                                  style={{ color: pathHex[committedBranch] }}
                                  className="animate-branch-commit"
                                >
                                  <path
                                    d={`M ${sx} ${sy} C ${cx} ${sy}, ${cx} ${ty}, ${tx} ${ty}`}
                                    fill="none"
                                    stroke={pathHex[committedBranch]}
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                  />
                                  <circle cx={sx} cy={sy} r="4" fill={pathHex[committedBranch]} />
                                  <circle cx={tx} cy={ty} r="4" fill={pathHex[committedBranch]} />
                                </g>
                              );
                            }

                            // Đang hiện cả 3 nhánh (xem trước previewPath) hoặc đang chạy hiệu ứng Khiêu Chiến xóa 2 nhánh kia
                            return rowOrder.map((p) => {
                              const ty = getNodeY(sNum, p);
                              const isCommittingThis = committingAnim === p;
                              const isVanishingThis = committingAnim !== null && committingAnim !== p;
                              const isPreviewedThis =
                                !committingAnim && selectedStageNum === sNum && previewPath === p;
                              const edgeOpacity = isVanishingThis
                                ? undefined
                                : selectedStageNum === sNum && previewPath && !isPreviewedThis && !committingAnim
                                ? 0.38
                                : 0.94;
                              return (
                                <g
                                  key={`fork-edge-${prevStage}-to-${sNum}-${p}-${justForkedStage || 0}`}
                                  style={{ color: pathHex[p] }}
                                  opacity={edgeOpacity}
                                  className={
                                    isCommittingThis
                                      ? 'animate-branch-commit'
                                      : isVanishingThis
                                      ? 'animate-branch-edge-vanish'
                                      : justForkedStage === sNum
                                      ? 'animate-branch-draw'
                                      : ''
                                  }
                                >
                                  <path
                                    d={`M ${sx} ${sy} C ${cx} ${sy}, ${cx} ${ty}, ${tx} ${ty}`}
                                    fill="none"
                                    stroke={pathHex[p]}
                                    strokeWidth={isCommittingThis ? 4.5 : isPreviewedThis ? 4 : 2.5}
                                    strokeLinecap="round"
                                  />
                                  <circle
                                    cx={sx}
                                    cy={sy}
                                    r={isPreviewedThis || isCommittingThis ? 3.8 : 2.8}
                                    fill={pathHex[p]}
                                  />
                                  <circle
                                    cx={tx}
                                    cy={ty}
                                    r={isPreviewedThis || isCommittingThis ? 3.8 : 2.8}
                                    fill={pathHex[p]}
                                  />
                                </g>
                              );
                            });
                          })}
                        </svg>

                        {treeStages.map((sNum) => {
                          const xPx = colX(sNum);
                          const localStageNum = sNum - chapterStart + 1;
                          const isFinalCol = sNum === chapterEnd;

                          // Ải 1 của Chương: 1 node duy nhất ở chính giữa (KHÔNG phân đạo!)
                          if (sNum === chapterStart) {
                            const isCleared1 = chaptersCleared >= sNum;
                            const isSel1 = selectedStageNum === sNum;
                            const stars1 = stageStarsMap[sNum] || 0;
                            return (
                              <div
                                key={`tree-stage-start-${sNum}`}
                                style={{
                                  left: `${xPx}px`,
                                  top: `${treeHeight / 2}px`,
                                  transform: 'translate(-50%, -50%)',
                                }}
                                className="absolute z-10"
                              >
                                <button
                                  type="button"
                                  onClick={() => handleSelectStageNode(sNum)}
                                  className={`w-[112px] px-2.5 py-2 rounded-2xl border-2 text-xs font-black transition-all flex flex-col items-center gap-0.5 ${
                                    isCleared1
                                      ? 'bg-[#072219] border-emerald-400 text-emerald-200 shadow-lg hover:scale-105'
                                      : 'bg-[#2a160c] border-amber-300 text-amber-100 shadow-xl animate-pulse'
                                  } ${isSel1 ? 'ring-2 ring-amber-300' : ''}`}
                                >
                                  <span>{isCleared1 ? '✅ Ải 1' : '⚔️ Ải 1'}</span>
                                  <span className="text-[9px] font-bold text-amber-200/90">
                                    Ch.{viewChapter} Khởi Đầu
                                  </span>
                                </button>
                                {isCleared1 && stars1 > 0 && (
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 flex items-center gap-0.5 bg-black/90 px-1.5 py-0.5 rounded-full border border-amber-500/30 whitespace-nowrap">
                                    {[1, 2, 3].map((st) => (
                                      <Star
                                        key={st}
                                        className={`w-2.5 h-2.5 ${stars1 >= st ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          // Các ải đã qua trong Chương: chỉ giữ lại ĐÚNG 1 nhánh đã chọn!
                          if (sNum <= chaptersCleared) {
                            const chosenP: StoryPath = story.path_history?.[sNum] || 'chinh';
                            const bNode =
                              getStageTreeBranches(sNum, profile).find((b) => b.path === chosenP) ||
                              getStageTreeBranches(sNum, profile)[0];
                            const meta = STORY_PATH_META[chosenP];
                            const stars = stageStarsMap[sNum] || 0;
                            const isSel = selectedStageNum === sNum;
                            return (
                              <div
                                key={`tree-cleared-${sNum}-${chosenP}`}
                                style={{
                                  left: `${xPx}px`,
                                  top: `${rowY[chosenP]}px`,
                                  transform: 'translate(-50%, -50%)',
                                }}
                                className="absolute z-10"
                              >
                                <button
                                  type="button"
                                  title={bNode.stageName}
                                  onClick={() => handleSelectStageNode(sNum, chosenP)}
                                  className={`w-[112px] px-2 py-1.5 rounded-xl border-2 text-[10px] transition-all flex flex-col items-center gap-0.5 bg-[#081214] ${
                                    meta.borderClass
                                  } ${isSel ? 'ring-2 ring-amber-300 scale-105' : 'hover:scale-105'}`}
                                >
                                  <div className="flex items-center justify-between w-full font-black">
                                    <span>
                                      {meta.icon} Ải {localStageNum}
                                    </span>
                                    <span>{isFinalCol ? '👑' : '✅'}</span>
                                  </div>
                                  <span className="w-full truncate text-[8px] font-bold text-emerald-200">
                                    {meta.shortName}
                                  </span>
                                </button>
                                {stars > 0 && (
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 flex items-center gap-0.5 bg-black/90 px-1.5 py-0.5 rounded-full border border-amber-500/30 whitespace-nowrap">
                                    {[1, 2, 3].map((st) => (
                                      <Star
                                        key={st}
                                        className={`w-2 h-2 ${stars >= st ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          // Ải tiếp theo (đã qua Ải 1 của Chương) hoặc preview Ải 2 khi đang ở Ải 1:
                          const stageNodes = getStageTreeBranches(sNum, profile);
                          const isStageUnlocked =
                            sNum === currentStage && !currentCoord.isChapterStart && !isCampaignCompleted;

                          // Chỉ lọc còn 1 nhánh SAU KHI đã nhấn Khiêu Chiến (committedBranch)!
                          const visibleNodes =
                            isStageUnlocked && committedBranch && !committingAnim
                              ? stageNodes.filter((n) => n.path === committedBranch)
                              : stageNodes;

                          return visibleNodes.map((bNode, bIdx) => {
                            const meta = STORY_PATH_META[bNode.path];
                            const isCommittingThis = committingAnim === bNode.path;
                            const isVanishingThis = committingAnim !== null && committingAnim !== bNode.path;
                            const isChosenNow =
                              committedBranch === bNode.path && !committingAnim && selectedStageNum === sNum;
                            const isPreviewedNow =
                              !committingAnim &&
                              !committedBranch &&
                              selectedStageNum === sNum &&
                              previewPath === bNode.path;
                            const isOtherDimmed =
                              !committingAnim &&
                              !committedBranch &&
                              selectedStageNum === sNum &&
                              Boolean(previewPath) &&
                              previewPath !== bNode.path;
                            return (
                              <div
                                key={`tree-next-${sNum}-${bNode.path}-${justForkedStage || 0}`}
                                style={{
                                  left: `${xPx}px`,
                                  top: `${rowY[bNode.path]}px`,
                                  transform: 'translate(-50%, -50%)',
                                  animationDelay: justForkedStage === sNum && !committingAnim ? `${bIdx * 70}ms` : undefined,
                                }}
                                className={`absolute z-10 ${
                                  isVanishingThis
                                    ? 'animate-branch-vanish pointer-events-none'
                                    : justForkedStage === sNum && !committingAnim
                                    ? 'animate-branch-pop'
                                    : ''
                                }`}
                              >
                                <button
                                  type="button"
                                  disabled={!isStageUnlocked || Boolean(committingAnim)}
                                  onClick={() => handlePreviewBranch(bNode.path)}
                                  title={`Ải ${sNum} (${meta.shortName}): ${bNode.approachTitle} • ${bNode.rewardTag}`}
                                  className={`w-[220px] px-2.5 py-2 rounded-xl border-2 text-left text-[9px] transition-all flex flex-col gap-1 bg-[#081214] ${
                                    !isStageUnlocked
                                      ? 'border-slate-800 text-slate-500 opacity-60 cursor-not-allowed'
                                      : isCommittingThis || isChosenNow
                                      ? `${meta.borderClass} ring-2 ring-rose-400 text-white shadow-[0_0_20px_rgba(244,63,94,0.45)] scale-105 cursor-pointer`
                                      : isPreviewedNow
                                      ? `${meta.borderClass} ring-2 ring-amber-300 text-white shadow-[0_0_16px_rgba(251,191,36,0.35)] scale-105 cursor-pointer`
                                      : `${meta.borderClass} ${isOtherDimmed ? 'opacity-70' : ''} hover:scale-105 hover:opacity-100 text-slate-100 cursor-pointer`
                                  }`}
                                >
                                  <div className="flex items-center justify-between w-full font-black text-[10px] leading-none">
                                    <span>
                                      {meta.icon} {meta.shortName}
                                    </span>
                                    <span>
                                      {!isStageUnlocked
                                        ? '🔒'
                                        : isChosenNow
                                        ? '⚔️'
                                        : isPreviewedNow
                                        ? '✓'
                                        : ''}
                                    </span>
                                  </div>
                                  <span
                                    className={`w-full whitespace-normal break-words leading-snug text-[9px] font-semibold ${
                                      !isStageUnlocked ? 'text-slate-500' : 'text-slate-200'
                                    }`}
                                  >
                                    {bNode.rewardTag}
                                  </span>
                                </button>
                              </div>
                            );
                          });
                        })}
                      </div>
                    </div>
                  );
              })()}

              {/* CỐT TRUYỆN TÌNH HUỐNG TẠI ẢI HIỆN TẠI */}
              <div className="rounded-xl border border-amber-500/35 bg-black/60 p-3.5 space-y-1.5">
                <div className="text-xs font-black text-amber-200 flex items-center gap-1.5">
                  <ScrollText className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Cốt Truyện Tình Huống: {currentStageSituation.title}</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{currentStageSituation.summary}</p>
              </div>

              {/* 3 ĐẠO: CỐT TRUYỆN BẢN THÂN & PHẦN THƯỞNG (RÊ CHUỘT VÀO VẬT PHẨM ĐỂ XEM CHI TIẾT) */}
              {!isReplayingCleared && !isCampaignCompleted && !selectedCoord.isChapterStart && !committedBranch && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
                      ⚖️ Tam Đạo — Chương {selectedCoord.chapterNum} • Ải {selectedCoord.stageInChapter} (Bấm chọn 1 thẻ bên dưới rồi nhấn &quot;Khiêu Chiến&quot; để chốt nhánh):
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {currentStageBranches.map((bNode) => {
                      const meta = STORY_PATH_META[bNode.path];
                      const isSelectedCard = previewPath === bNode.path;
                      return (
                        <div
                          key={bNode.path}
                          onClick={() => handlePreviewBranch(bNode.path)}
                          className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 transition cursor-pointer ${
                            meta.borderClass
                          } ${
                            isSelectedCard
                              ? 'ring-2 ring-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.22)] scale-[1.01]'
                              : 'hover:border-amber-400/60 opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-xs font-black ${meta.textClass}`}>
                                {meta.icon} {meta.shortName}
                              </span>
                              {isSelectedCard && (
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                                  ✓ Đang Chọn
                                </span>
                              )}
                            </div>

                            <div>
                              <h4 className="text-xs font-extrabold text-white">{bNode.approachTitle}</h4>
                              <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                                {bNode.approachDesc}
                              </p>
                            </div>

                            <div className="rounded-xl border border-cyan-500/25 bg-black/50 px-2.5 py-2 space-y-0.5">
                              <span className="text-[10px] font-bold text-cyan-300 block">
                                🎭 Cách Bản Thân Đối Xử Với Tình Huống:
                              </span>
                              <p className="text-[11px] text-slate-200 leading-relaxed italic">
                                &quot;{bNode.personalStory}&quot;
                              </p>
                            </div>

                            <div className="pt-1.5 border-t border-white/10 space-y-1">
                              <span className="text-[10px] font-bold text-amber-300/90 block">
                                🎁 Phần Thưởng (Rê chuột vào để xem công dụng):
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {bNode.rewardBreakdown.map((item) => {
                                  const tip = getRewardChipTooltip(item, profile);
                                  return (
                                    <div key={item} className="group/tip relative inline-flex">
                                      <span
                                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border cursor-help transition ${
                                          tip.isSpecial
                                            ? 'bg-amber-950/70 border-amber-400/50 text-amber-100 underline decoration-dotted underline-offset-2'
                                            : 'bg-black/60 border-amber-500/30 text-amber-100'
                                        }`}
                                      >
                                        {item}
                                        {tip.isSpecial ? ' ⓘ' : ''}
                                      </span>
                                      <div className="hidden group-hover/tip:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 w-56 rounded-xl border border-amber-400/55 bg-[#070d12]/95 p-2.5 shadow-2xl pointer-events-none">
                                        <div className="text-[11px] font-black text-amber-300">{tip.title}</div>
                                        <div className="text-[10px] text-slate-200 leading-relaxed mt-1">{tip.desc}</div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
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
            {(() => {
              const chosenForAction = committedBranch || previewPath;
              const needsBranchChoice =
                selectedStageNum >= 2 && !chosenForAction && !isReplayingCleared && !isCampaignCompleted;
              return (
                <div className="shrink-0 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    disabled={needsBranchChoice || Boolean(committingAnim)}
                    onClick={handleStartDialogue}
                    className={`px-6 py-3.5 rounded-xl font-black text-xs flex items-center gap-2 transition ${
                      needsBranchChoice
                        ? 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 shadow-xl shadow-amber-500/25 transform active:scale-95'
                    }`}
                  >
                    <Swords className="w-4 h-4" />
                    <span>
                      {committingAnim
                        ? '⏳ ĐANG RẼ NHÁNH & KHAI CHIẾN...'
                        : needsBranchChoice
                        ? 'CHỌN 1 ĐẠO Ở TRÊN ĐỂ KHIÊU CHIẾN'
                        : isReplayingCleared
                        ? `TÁI CHIẾN ẢI ${selectedStageNum} (SĂN 3★)`
                        : duelState === 'lost'
                        ? 'TÁI CHIẾN ẢI NÀY'
                        : selectedStageNum >= 2 && chosenForAction
                        ? `KHIÊU CHIẾN ẢI ${selectedStageNum} (${STORY_PATH_META[chosenForAction].shortName.toUpperCase()})`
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
              );
            })()}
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

            {/* Chọn Đội Hình Xuất Chiến (4 Slot + 1 Phụ Trợ) Ngay Trong Cốt Truyện */}
            <div className="lg:col-span-7 rounded-2xl border border-amber-500/30 bg-[#091210]/90 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-amber-200">
                    ⚔️ Đội Hình Ra Trận ({storyMaxSlots} Ra Sân{storyAssistUnlocked ? ' + 1 Phụ Trợ' : ''})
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

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const isLocked = slotIdx >= storyMaxSlots;
                  const reqInfo = getSlotUnlockRequirement(slotIdx, profile.faction);
                  const slotLabel =
                    slotIdx === 0
                      ? 'Tiền 1'
                      : slotIdx === 1
                      ? 'Tiền 2'
                      : slotIdx === 2
                      ? 'Hậu 1'
                      : 'Hậu 2';
                  const unit = !isLocked
                    ? isNguThu
                      ? profile.active_pets[slotIdx]
                      : profile.active_gus[slotIdx]
                    : undefined;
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
                  const unitClsMeta = unitName
                    ? COMBAT_CLASS_META[getUnitCombatClass(unitName, isNguThu ? 'NguThu' : 'CoSu')]
                    : null;
                  const adv = unitEl ? getElementAdvantage(unitEl, bossElement) : null;

                  return (
                    <div
                      key={slotIdx}
                      className={`rounded-xl border p-2 flex flex-col justify-between gap-1.5 ${
                        isLocked
                          ? 'border-slate-800 bg-slate-950/75 opacity-70'
                          : swapStorySlot === slotIdx
                          ? 'border-amber-400 bg-amber-950/35'
                          : 'border-slate-800 bg-black/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px]">
                        <span className="font-bold text-slate-400">Trận {slotIdx + 1} • {slotLabel}</span>
                        {!isLocked && adv && adv.mult > 1 && (
                          <span className="text-emerald-300 font-black">⚡ +30%</span>
                        )}
                        {!isLocked && adv && adv.mult < 1 && (
                          <span className="text-rose-400 font-black">⚠️ -15%</span>
                        )}
                      </div>

                      {isLocked ? (
                        <div className="text-[10px] text-amber-300/90 font-bold py-2 text-center leading-tight">
                          🔒 Mở ở {reqInfo.label}
                        </div>
                      ) : unit && unitArt && unitElMeta && unitClsMeta ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={unitArt.src}
                            style={unitArt.filter ? { filter: unitArt.filter } : undefined}
                            alt={unit.name}
                            className="w-9 h-9 rounded-lg object-cover border border-white/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-white truncate">{unit.name}</div>
                            <div className="text-[9px] text-slate-300 flex items-center gap-1 flex-wrap">
                              <span>{unitClsMeta.icon} {unitClsMeta.name}</span>
                              <span>• {unitElMeta.icon}</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-500 py-2 text-center">Trống</div>
                      )}

                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => setSwapStorySlot(swapStorySlot === slotIdx ? null : slotIdx)}
                        className="w-full py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200 text-[10px] font-bold disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        {isLocked ? '🔒 Đang Khóa' : swapStorySlot === slotIdx ? 'Đóng Chọn ▲' : '🔄 Đổi Từ Kho'}
                      </button>
                    </div>
                  );
                })}

                {/* Ô Thứ 4: Trận Vị Phụ Trợ (Không Ra Sân) */}
                {(() => {
                  const reqAssist = getSlotUnlockRequirement('assist', profile.faction);
                  const assistPet = storyAssistUnlocked ? profile.assist_pet || null : null;
                  const assistGu = storyAssistUnlocked ? profile.assist_gu || null : null;
                  const assistUnit = isNguThu ? assistPet : assistGu;
                  const assistArt = assistUnit
                    ? isNguThu
                      ? getPetArt(assistUnit.name, assistUnit.evolution_stage)
                      : getGuArt(assistUnit.name, assistUnit.evolution_stage)
                    : null;
                  const assistEl = assistUnit
                    ? getUnitFiveElement(assistUnit.name, isNguThu ? 'NguThu' : 'CoSu')
                    : null;
                  const assistElMeta = assistEl ? FIVE_ELEMENT_META[assistEl] : null;
                  const assistAura = isNguThu ? getAssistPetAura(assistPet) : null;

                  return (
                    <div
                      className={`rounded-xl border p-2 flex flex-col justify-between gap-1.5 ${
                        !storyAssistUnlocked
                          ? 'border-slate-800 bg-slate-950/75 opacity-70'
                          : swapStorySlot === 'assist'
                          ? 'border-rose-400 bg-rose-950/35'
                          : 'border-rose-500/45 bg-rose-950/15'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px] gap-1">
                        <span className={`font-black ${storyAssistUnlocked ? 'text-rose-200' : 'text-slate-400'}`}>✨ Phụ Trợ</span>
                        <span className="text-[8px] px-1 py-0.5 rounded bg-black/60 text-amber-200 font-bold">
                          Không Ra Sân
                        </span>
                      </div>

                      {!storyAssistUnlocked ? (
                        <div className="text-[10px] text-amber-300/90 font-bold py-1.5 text-center leading-tight">
                          🔒 Mở ở {reqAssist.label}
                        </div>
                      ) : assistUnit && assistArt && assistElMeta ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <img
                              src={assistArt.src}
                              style={assistArt.filter ? { filter: assistArt.filter } : undefined}
                              alt={assistUnit.name}
                              className="w-9 h-9 rounded-lg object-cover border border-rose-400/40 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-white truncate">{assistUnit.name}</div>
                              <div className="text-[9px] text-rose-200 truncate">
                                {isNguThu
                                  ? assistAura
                                    ? `+${Math.round(assistAura.pct * 100)}% Toàn Đội`
                                    : `${assistElMeta.icon} ${assistElMeta.label}`
                                  : '⚡ Sát Chiêu Hợp Kích'}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[9px] text-rose-200/70 py-1.5 text-center leading-tight">
                          {isNguThu ? 'Buff chỉ số & Trận Pháp' : 'Kích hoạt thêm Sát Chiêu'}
                        </div>
                      )}

                      <div className="flex items-center gap-1">
                        {storyAssistUnlocked && assistUnit && (
                          <button
                            type="button"
                            onClick={handleRemoveStoryAssist}
                            className="px-1.5 py-1 rounded-lg bg-black/60 hover:bg-rose-900/60 border border-rose-400/35 text-rose-200 text-[10px] font-bold transition"
                            title="Tháo về Kho"
                          >
                            ✕
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={!storyAssistUnlocked}
                          onClick={() => setSwapStorySlot(swapStorySlot === 'assist' ? null : 'assist')}
                          className="flex-1 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900/70 border border-rose-500/40 text-amber-200 text-[10px] font-bold disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                          {!storyAssistUnlocked
                            ? '🔒 Đang Khóa'
                            : swapStorySlot === 'assist'
                            ? 'Đóng ▲'
                            : assistUnit
                            ? '🔄 Đổi'
                            : '+ Gắn Kho'}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Ngăn chọn nhanh từ Kho cho Slot đang chọn */}
              {swapStorySlot !== null && (
                <div className="rounded-xl border border-amber-500/40 bg-black/65 p-2.5 space-y-2">
                  <div className="text-[10px] font-bold text-amber-200">
                    Chọn {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} từ Kho để đưa vào{' '}
                    {swapStorySlot === 'assist' ? 'Trận Vị Phụ Trợ' : `Trận ${swapStorySlot + 1}`}:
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
                              onClick={() =>
                                swapStorySlot === 'assist'
                                  ? handleSwapStoryAssist(bIdx)
                                  : handleSwapStorySquad(swapStorySlot, bIdx)
                              }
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
