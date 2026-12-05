import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Zap, Sparkles, AlertTriangle, UserX, Flame, Gift, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PlayerProfile, AiFocusStatus } from '../types';
import {
  getAptitudeMeta,
  getAptitudeDisplayName,
  createInitialStoryState,
  getMaTinhPenalty,
} from '../data/storyEngine';
import { sfx, AmbienceMode } from '../utils/soundEngine';
import { computeGuMaxExp, computePetMaxExp } from '../data/gachaPool';
import {
  getBreakthroughRequirement,
  getUpcomingBreakthroughArtifact,
  modifyBreakthroughItem,
  computeCurrentStamina,
  addAutoBattleCharges,
  POMODORO_25M_AUTO_BATTLE_BONUS,
  addChessCharges,
  POMODORO_25M_CHESS_BONUS,
  ARENA_SKIP_ITEM_ID,
} from '../data/realmSystem';

interface PomodoroTimerProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  aiStatus: AiFocusStatus;
  cameraReady: boolean;
  addToast: (msg: string) => void;
  onBreakthrough: () => void;
  onOpenChess?: () => void;
}

const AWAY_PENALTY_SECONDS = 15 * 60; // Rời ghế quá 15 phút bắt đầu bị phạt
const AWAY_ABORT_SECONDS = 30 * 60;   // Rời ghế quá 30 phút bị hủy phiên bế quan
const MINI_REWARD_SECONDS = 5 * 60;   // Cứ 5 phút thưởng Linh Thạch + EXP + Vật phẩm
const GRAND_REWARD_SECONDS = 25 * 60; // Cứ 25 phút liên tục có Đại Thưởng + 5 phút Thư Giãn!
const BREAK_DURATION_SECONDS = 5 * 60; // 5 phút thư giãn chuẩn Pomodoro (miễn phạt điện thoại & rời ghế)

function sendSystemNotification(title: string, body: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      const icon = `${import.meta.env.BASE_URL}assets/game-logo.png`;
      new Notification(title, { body, icon });
    } catch {
      // ignore
    }
  }
}

const ITEM_DROPS = [
  { key: 'food_nguyet_lan' as const, name: 'Nguyệt Lan Thảo' },
  { key: 'food_thanh_truc' as const, name: 'Thanh Trúc Đan' },
  { key: 'food_hac_tru' as const, name: 'Hắc Trư Nhục' },
  { key: 'food_thien_nien_doc' as const, name: 'Thiên Niên Độc Thảo' },
];

function formatMMSS(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
  profile,
  setProfile,
  aiStatus,
  cameraReady,
  addToast,
  onBreakthrough,
  onOpenChess,
}) => {
  const [duration, setDuration] = useState<number>(25 * 60);
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isBreakMode, setIsBreakMode] = useState<boolean>(false);
  const [breakTimeLeft, setBreakTimeLeft] = useState<number>(BREAK_DURATION_SECONDS);
  const [completionAlert, setCompletionAlert] = useState<string | null>(null);
  const [awaySeconds, setAwaySeconds] = useState<number>(0);
  const [penaltyCount, setPenaltyCount] = useState<number>(0);
  const [continuousSeconds, setContinuousSeconds] = useState<number>(0);
  const [lastRewardBanner, setLastRewardBanner] = useState<string | null>(null);
  const [ambienceMode, setAmbienceMode] = useState<AmbienceMode>(() => sfx.getAmbienceMode());
  const [ambienceVol, setAmbienceVol] = useState<number>(0.45);

  const handleSelectAmbience = (mode: AmbienceMode) => {
    setAmbienceMode(mode);
    sfx.setAmbience(mode, ambienceVol);
  };

  const handleAmbienceVolChange = (val: number) => {
    setAmbienceVol(val);
    sfx.setAmbienceVolume(val);
  };

  const prevStatusRef = useRef<AiFocusStatus>(aiStatus);
  const lastRewardedSecRef = useRef<number>(0);
  const aptitude = getAptitudeMeta(profile.aptitude_tier);
  const aptitudeName = getAptitudeDisplayName(profile.faction, profile.aptitude_tier);

  useEffect(() => {
    if (isRunning && prevStatusRef.current === 'LyKhaiViTri' && aiStatus === 'NhapDinh') {
      if (awaySeconds > 0) {
        addToast('✅ Đạo hữu đã quay lại ghế! Tụ Linh Pháp Trận tiếp tục vận hành.');
      }
      setAwaySeconds(0);
    }
    prevStatusRef.current = aiStatus;
  }, [aiStatus, isRunning, awaySeconds, addToast]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      // TRONG 5 PHÚT THƯ GIÃN: Đếm ngược bình thường, MIỄN PHẠT hoàn toàn điện thoại & rời ghế!
      if (isBreakMode) {
        setBreakTimeLeft((prev) => {
          if (prev <= 1) {
            setIsBreakMode(false);
            sfx.playZenBell();
            sendSystemNotification(
              '🔔 Hết 5 Phút Thư Giãn — Pomodoro Tiên Lộ',
              'Chuông thiền đã điểm! Hãy quay lại Động Phủ tiếp tục hành trình Bế Quan.'
            );
            setCompletionAlert('🔔 Hết 5 phút thư giãn! Chuông thiền đã điểm — sẵn sàng tiếp tục Bế Quan!');
            addToast('🔔 Hết 5 phút thư giãn! Chuông thiền đã vang lên — tiếp tục Bế Quan thôi đạo hữu!');
            return BREAK_DURATION_SECONDS;
          }
          return prev - 1;
        });
        return;
      }

      // BẮT BUỘC PHẢI BẬT CAMERA: nếu tắt Camera giữa chừng (ngoài giờ nghỉ 5p) thì đóng băng thời gian!
      if (!cameraReady) return;
      if (aiStatus === 'TamMaXamNhap') return;

      if (aiStatus === 'LyKhaiViTri') {
        setAwaySeconds((prevAway) => {
          const nextAway = prevAway + 1;

          if (nextAway >= AWAY_ABORT_SECONDS) {
            setIsRunning(false);
            setTimeLeft(duration);
            setContinuousSeconds(0);
            lastRewardedSecRef.current = 0;
            setPenaltyCount((c) => c + 1);
            setProfile((prev) => ({
              ...prev,
              tu_vi_exp: Math.max(0, prev.tu_vi_exp - 30),
              inventory: {
                ...prev.inventory,
                linh_thach: Math.max(0, prev.inventory.linh_thach - 25),
                nguyen_thach: Math.max(0, prev.inventory.nguyen_thach - 25),
              },
            }));
            addToast(
              '💀 BỎ BẾ QUAN QUÁ LÂU (30 phút)! Phiên Pomodoro bị hủy & reset chuỗi liên tục, phạt -30 Tu Vi & -25 Linh/Nguyên Thạch!'
            );
            return 0;
          }

          if (nextAway > 0 && nextAway % AWAY_PENALTY_SECONDS === 0) {
            setPenaltyCount((c) => c + 1);
            setProfile((prev) => ({
              ...prev,
              tu_vi_exp: Math.max(0, prev.tu_vi_exp - 20),
              inventory: {
                ...prev.inventory,
                linh_thach: Math.max(0, prev.inventory.linh_thach - 15),
                nguyen_thach: Math.max(0, prev.inventory.nguyen_thach - 15),
              },
            }));
            addToast(
              `⚠️ PHẠT RỜI GHẾ QUÁ LÂU (${Math.floor(nextAway / 60)} phút)! Bị trừ -20 Tu Vi EXP & -15 Linh/Nguyên Thạch!`
            );
          }

          return nextAway;
        });
        return;
      }

      setContinuousSeconds((prev) => prev + 1);
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, isBreakMode, cameraReady, aiStatus, duration, setProfile, addToast]);

  // Cứ mỗi 5 phút thưởng Linh Thạch + EXP + Vật phẩm; cứ mỗi 25 phút liên tục (25p, 50p, 75p...) có Đại Thưởng!
  useEffect(() => {
    if (continuousSeconds <= 0 || continuousSeconds % MINI_REWARD_SECONDS !== 0) return;
    if (lastRewardedSecRef.current === continuousSeconds) return;
    lastRewardedSecRef.current = continuousSeconds;

    const totalContinuousMins = Math.floor(continuousSeconds / 60);
    const isGrandMilestone = continuousSeconds % GRAND_REWARD_SECONDS === 0;
    const grandCycle = Math.floor(continuousSeconds / GRAND_REWARD_SECONDS);

    // Phần thưởng cơ bản mỗi 5 phút
    const miniExp = Math.max(15, Math.round(50 * aptitude.multiplier));
    const miniStone = 15;
    const miniItem = ITEM_DROPS[Math.floor(Math.random() * ITEM_DROPS.length)];

    // Đại thưởng mỗi 25 phút liên tục: 50p & 75p+ to vượt trội so với 25p!
    let grandExp = 0;
    let grandStone = 0;
    let grandBonusItemQty = 0;
    let grandRareItemQty = 0;
    let grandDaoTam = 2;
    let grandDestiny = 2;
    let grandTierLabel = '';

    if (isGrandMilestone) {
      if (grandCycle === 1) {
        // Mốc 25p — Tiểu Chu Thiên
        grandExp = Math.max(60, Math.round(150 * aptitude.multiplier));
        grandStone = 60;
        grandBonusItemQty = 2;
        grandRareItemQty = 1;
        grandDaoTam = 6;
        grandDestiny = 8;
        grandTierLabel = 'Tiểu Chu Thiên • x1.0';
      } else if (grandCycle === 2) {
        // Mốc 50p — Đại Chu Thiên (to gần gấp đôi 25p)
        grandExp = Math.max(120, Math.round(280 * aptitude.multiplier));
        grandStone = 130;
        grandBonusItemQty = 4;
        grandRareItemQty = 3;
        grandDaoTam = 10;
        grandDestiny = 14;
        grandTierLabel = 'Đại Chu Thiên • x1.9';
      } else {
        // Mốc 75p, 100p... — Tam Chu Thiên Cực Đại
        const scale = 2.8 + (grandCycle - 3) * 0.8;
        grandExp = Math.max(200, Math.round(150 * scale * aptitude.multiplier));
        grandStone = Math.round(80 * scale);
        grandBonusItemQty = 6 + (grandCycle - 3) * 2;
        grandRareItemQty = 5 + (grandCycle - 3) * 2;
        grandDaoTam = 15;
        grandDestiny = 20;
        grandTierLabel = `Tam Chu Thiên • x${scale.toFixed(1)}`;
      }
    }

    const grandBonusItem = ITEM_DROPS[Math.floor(Math.random() * 3)];

    const maPenalty = getMaTinhPenalty(profile.story?.ma_tinh || 0);
    const totalExp = Math.max(10, Math.round((miniExp + grandExp) * (1 - maPenalty.tuViPenaltyPct)));
    const companionExp = Math.max(15, Math.round(totalExp * 0.55)); // Đội hình ngoài màn hình chính hưởng ké EXP cùng chủ nhân!
    const totalStone = miniStone + grandStone;
    const staminaGain = 5 + (isGrandMilestone ? (grandCycle >= 3 ? 45 : grandCycle === 2 ? 30 : 15) : 0);
    const currencyLabel = profile.faction === 'NguThu' ? 'Linh Thạch' : 'Nguyên Thạch';
    const todayKey = new Date().toISOString().slice(0, 10);

    // Ở mốc Đại Thưởng 25p (50% tỉ lệ) hoặc 50p/75p+ (100% bảo đảm) rớt Vật Phẩm Đột Phá Đại Cảnh Giới!
    const upcomingArtifact = isGrandMilestone ? getUpcomingBreakthroughArtifact(profile) : null;
    const droppedArtifact =
      upcomingArtifact && (grandCycle >= 2 || Math.random() < 0.5) ? upcomingArtifact : null;

    sfx.playGong();

    setProfile((prev) => {
      const curStory = prev.story || createInitialStoryState();
      const nextInv = {
        ...prev.inventory,
        linh_thach: prev.inventory.linh_thach + totalStone,
        nguyen_thach: prev.inventory.nguyen_thach + totalStone,
      };
      nextInv[miniItem.key] = (nextInv[miniItem.key] || 0) + 1;

      if (isGrandMilestone) {
        nextInv[grandBonusItem.key] = (nextInv[grandBonusItem.key] || 0) + grandBonusItemQty;
        nextInv.food_thien_nien_doc = (nextInv.food_thien_nien_doc || 0) + grandRareItemQty;
      }

      const prevLog = prev.daily_focus_log || {};
      const nextLog = {
        ...prevLog,
        [todayKey]: (prevLog[todayKey] || 0) + 5,
      };
      const isSameDay = prev.daily_quests_date === todayKey;
      const prevSessionsToday = isSameDay ? prev.daily_sessions_today || 0 : 0;
      const prevWinsToday = isSameDay ? prev.daily_wins_today || 0 : 0;
      const prevClaimed = isSameDay ? prev.daily_quests_claimed || [] : [];

      const curPetBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
      const nowMs = Date.now();
      const stam = computeCurrentStamina(prev, nowMs);

      // Đội hình đang ra sân + Trận Vị Phụ Trợ đều hưởng ké EXP cùng chủ nhân khi Bế Quan!
      const applyPetSessionExp = (p: (typeof prev.active_pets)[number]) => {
        const np = { ...p, exp: p.exp + companionExp };
        while (np.exp >= np.max_exp) {
          np.exp -= np.max_exp;
          np.level += 1;
          np.max_exp = computePetMaxExp(np.level, np.rarity);
          np.max_hp += 20;
          np.hp = np.max_hp;
          np.atk += 6;
          np.def += 4;
          np.spd += 2;
        }
        if (np.level >= 35) np.tier = 'HoaHinh';
        else if (np.level >= 20) np.tier = 'TruongThanh';
        else if (np.level >= 10) np.tier = 'ThieuNien';
        return np;
      };

      const applyGuSessionExp = (g: (typeof prev.active_gus)[number]) => {
        const maxExp = g.max_exp || computeGuMaxExp(g.chuyen, g.sub_stage || 0, g.rarity);
        const newExp = Math.min(maxExp, (g.exp || 0) + companionExp);
        return {
          ...g,
          exp: newExp,
          max_exp: maxExp,
          current_food_eaten: Math.round((newExp / maxExp) * g.food_needed_for_evolution),
          is_dormant: false,
          level_schema_version: 5,
        };
      };

      const nextActivePets =
        prev.faction === 'NguThu' ? prev.active_pets.map(applyPetSessionExp) : prev.active_pets;
      const nextAssistPet =
        prev.faction === 'NguThu' && prev.assist_pet ? applyPetSessionExp(prev.assist_pet) : prev.assist_pet;

      const nextActiveGus =
        prev.faction === 'CoSu' ? prev.active_gus.map(applyGuSessionExp) : prev.active_gus;
      const nextAssistGu =
        prev.faction === 'CoSu' && prev.assist_gu ? applyGuSessionExp(prev.assist_gu) : prev.assist_gu;

      // Rớt thêm Thức Ăn Cổ Trùng Trung Cấp (mốc 25p) / Cao Cấp (mốc 50p+) cho thức ăn ưa thích của Cổ đầu tiên
      const nextGuFoodBag = { ...(prev.gu_food_tier_bag || {}) };
      if (isGrandMilestone && prev.faction === 'CoSu' && prev.active_gus.length > 0) {
        const fav = prev.active_gus[0].favorite_food;
        const cur = nextGuFoodBag[fav] || { trung: 0, cao: 0 };
        nextGuFoodBag[fav] = {
          trung: cur.trung + (grandCycle === 1 ? 1 : 2),
          cao: cur.cao + (grandCycle >= 2 ? 1 : 0),
        };
      }

      let nextProfile: PlayerProfile = {
        ...prev,
        total_focus_minutes: prev.total_focus_minutes + 5,
        focus_sessions_completed: prev.focus_sessions_completed + (isGrandMilestone ? 1 : 0),
        tu_vi_exp: prev.tu_vi_exp + totalExp,
        active_pets: nextActivePets,
        assist_pet: nextAssistPet,
        active_gus: nextActiveGus,
        assist_gu: nextAssistGu,
        stamina: stam.current + staminaGain,
        stamina_updated_at: nowMs,
        inventory: nextInv,
        gu_food_tier_bag: nextGuFoodBag,
        pet_food_bag: {
          ...curPetBag,
          linh_thu_dan: curPetBag.linh_thu_dan + 1,
          chu_qua: curPetBag.chu_qua + (isGrandMilestone ? 1 : 0),
          huyet_nhuc: curPetBag.huyet_nhuc + (isGrandMilestone && grandCycle >= 2 ? 1 : 0),
        },
        daily_focus_log: nextLog,
        daily_quests_date: todayKey,
        daily_sessions_today: prevSessionsToday + (isGrandMilestone ? 1 : 0),
        daily_wins_today: prevWinsToday,
        daily_quests_claimed: prevClaimed,
        world_boss_damage: (prev.world_boss_damage || 0) + (isGrandMilestone ? 500 : 100),
        story: {
          ...curStory,
          dao_tam: curStory.dao_tam + grandDaoTam,
          ma_tinh: Math.max(0, curStory.ma_tinh - (isGrandMilestone ? 5 : 0)),
          destiny_points: Math.min(100, curStory.destiny_points + grandDestiny),
        },
      };

      if (droppedArtifact) {
        nextProfile = modifyBreakthroughItem(nextProfile, droppedArtifact.id, 1);
      }
      if (isGrandMilestone) {
        nextProfile = addAutoBattleCharges(nextProfile, POMODORO_25M_AUTO_BATTLE_BONUS, todayKey);
        nextProfile = addChessCharges(nextProfile, POMODORO_25M_CHESS_BONUS, todayKey);
        nextProfile = modifyBreakthroughItem(nextProfile, ARENA_SKIP_ITEM_ID, 1);
        if (grandCycle >= 2) {
          nextProfile = modifyBreakthroughItem(nextProfile, 'tay_tuy_linh_dich', 1);
        }
      }

      return nextProfile;
    });

    if (isGrandMilestone) {
      confetti({
        particleCount: grandCycle >= 3 ? 220 : grandCycle === 2 ? 180 : 130,
        spread: grandCycle >= 2 ? 105 : 85,
        origin: { y: 0.55 },
      });
      const artifactBonusText = droppedArtifact
        ? ` & 🎁 RỚT HIẾM +1 ${droppedArtifact.icon} ${droppedArtifact.name}!`
        : '';
      const msg = `🏆 ĐẠI THƯỞNG ${totalContinuousMins} PHÚT LIÊN TỤC (${grandTierLabel})! +${staminaGain} ⚡ Thể Lực, +${totalExp} Tu Vi, Đội Hình Hưởng Ké +${companionExp} EXP, +${totalStone} ${currencyLabel}, +${POMODORO_25M_AUTO_BATTLE_BONUS} 🤖 Lượt Tự Đánh, +${POMODORO_25M_CHESS_BONUS} ♟️ Kỳ Duyên Lệnh & +1 ⚔️ Khiêu Chiến Lệnh${artifactBonusText}`;
      setLastRewardBanner(msg);
      addToast(msg);

      // Nguyên tắc Pomodoro chuẩn: cứ đủ 25 phút tập trung -> Điểm Chuông Thiền & tự mở 5 phút Thư Giãn (miễn phạt AI)!
      sfx.playZenBell();
      setIsBreakMode(true);
      setBreakTimeLeft(BREAK_DURATION_SECONDS);
      setAwaySeconds(0);
      setCompletionAlert(
        `🔔 Đã hoàn thành mốc ${totalContinuousMins} phút! Nghỉ thư giãn 5 phút — bạn có thể thoải mái bấm điện thoại hoặc rời khỏi chỗ ngồi mà KHÔNG bị phạt.`
      );
      sendSystemNotification(
        `🔔 Hoàn thành ${totalContinuousMins} phút Bế Quan!`,
        'Chuông thiền đã điểm — bạn được nghỉ thư giãn 5 phút (miễn phạt điện thoại & rời ghế)!'
      );
    } else {
      const msg = `✨ Thưởng 5p (Mốc ${totalContinuousMins}p): +${staminaGain} ⚡ Thể Lực, +${totalExp} Tu Vi, Đội Hình +${companionExp} EXP & +${totalStone} ${currencyLabel}!`;
      setLastRewardBanner(msg);
      addToast(msg);
    }
  }, [continuousSeconds, aptitude.multiplier, profile.faction, setProfile, addToast]);

  useEffect(() => {
    if (timeLeft === 0 && isRunning && !isBreakMode) {
      sfx.playZenBell();
      setIsRunning(false);
      setAwaySeconds(0);
      setTimeLeft(duration);
      setCompletionAlert(
        `🔔 Đã hoàn thành toàn bộ phiên Bế Quan ${Math.round(duration / 60)} phút! Chuông thiền đã điểm thông báo.`
      );
      sendSystemNotification(
        '🔔 Hoàn Thành Phiên Pomodoro Tiên Lộ!',
        `Bạn đã hoàn tất phiên Bế Quan ${Math.round(duration / 60)} phút. Hãy nghỉ ngơi thư giãn!`
      );
      addToast(`🔔 CHUÔNG THIỀN BÁO HẾT GIỜ! Hoàn thành phiên Bế Quan ${Math.round(duration / 60)} phút!`);
    }
  }, [timeLeft, isRunning, isBreakMode, duration, addToast]);

  const displaySeconds = isBreakMode ? breakTimeLeft : timeLeft;
  const minutes = Math.floor(displaySeconds / 60);
  const seconds = displaySeconds % 60;
  const progressPercent = isBreakMode
    ? ((BREAK_DURATION_SECONDS - breakTimeLeft) / BREAK_DURATION_SECONDS) * 100
    : ((duration - timeLeft) / duration) * 100;
  const canBreakthrough = profile.tu_vi_exp >= profile.tu_vi_max;

  const isPausedByAway = isRunning && !isBreakMode && aiStatus === 'LyKhaiViTri';
  const isPausedByPhone = isRunning && !isBreakMode && aiStatus === 'TamMaXamNhap';
  const secondsUntilNextPenalty = AWAY_PENALTY_SECONDS - (awaySeconds % AWAY_PENALTY_SECONDS);

  const continuousMinutes = Math.floor(continuousSeconds / 60);
  const secsUntilNextMini = MINI_REWARD_SECONDS - (continuousSeconds % MINI_REWARD_SECONDS);
  const secsUntilNextGrand = GRAND_REWARD_SECONDS - (continuousSeconds % GRAND_REWARD_SECONDS);
  const completedGrandCycles = Math.floor(continuousSeconds / GRAND_REWARD_SECONDS);
  const nextGrandMinute = (completedGrandCycles + 1) * 25;
  const pipsInCurrentCycle = Math.floor((continuousSeconds % GRAND_REWARD_SECONDS) / MINI_REWARD_SECONDS);

  return (
    <div className="flex flex-col items-center justify-center space-y-5 relative">
      {/* Aptitude / Spirit Root Effect Bar */}
      <div className="w-full max-w-lg rounded-xl border border-amber-500/25 bg-black/45 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-amber-300/80 block font-semibold">
            {profile.faction === 'NguThu' ? 'Phẩm Chất Linh Căn' : 'Tư Chất Không Khiếu'}
          </span>
          <span className={`font-bold ${aptitude.colorClass}`}>{aptitudeName}</span>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 block">Tốc Độ Hấp Thụ</span>
          <span
            className={`font-mono font-extrabold text-sm ${
              aptitude.multiplier < 1
                ? 'text-rose-400'
                : aptitude.multiplier >= 1.5
                ? 'text-amber-300'
                : 'text-cyan-300'
            }`}
          >
            {aptitude.multiplier.toFixed(2)}x Tu Vi
          </span>
        </div>
      </div>

      {/* Thông Báo Chuông Thiền & Chế Độ Nghỉ Thư Giãn 5 Phút (Miễn Phạt AI) */}
      {isBreakMode && (
        <div className="w-full max-w-lg rounded-xl border border-emerald-400/75 bg-gradient-to-r from-emerald-950/75 via-teal-950/60 to-cyan-950/60 p-3.5 text-xs space-y-2 shadow-lg">
          <div className="flex items-center justify-between gap-2 text-emerald-200 font-black">
            <span>🍵 GIỜ THƯ GIÃN 5 PHÚT (NGUYÊN TẮC 25p/5p)</span>
            <span className="font-mono text-emerald-300 text-sm">{formatMMSS(breakTimeLeft)}</span>
          </div>
          <p className="text-[11px] text-emerald-100/90 leading-relaxed">
            Thiên Nhãn AI đang <strong>TẠM MIỄN PHẠT</strong> — bạn có thể thoải mái <strong>bấm điện thoại</strong> hoặc <strong>rời khỏi chỗ ngồi</strong> thư giãn mắt &amp; uống nước! Hết 5 phút chuông thiền sẽ vang lên báo quay lại.
          </p>
          <div className="flex flex-wrap gap-2">
            {onOpenChess && (
              <button
                type="button"
                onClick={onOpenChess}
                className="flex-1 min-w-[180px] py-1.5 px-3 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/60 text-amber-100 text-[11px] font-bold transition"
              >
                ♟️ Đánh Cờ Tướng Ngộ Đạo Ý (Chống Brain Rot)
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsBreakMode(false);
                setBreakTimeLeft(BREAK_DURATION_SECONDS);
                setCompletionAlert(null);
                addToast('✨ Đã kết thúc giờ thư giãn sớm — tiếp tục Bế Quan!');
              }}
              className="flex-1 min-w-[180px] py-1.5 px-3 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/50 text-emerald-100 text-[11px] font-bold transition"
            >
              ⏭️ Bỏ Qua Nghỉ &amp; Tiếp Tục Bế Quan Ngay
            </button>
          </div>
        </div>
      )}

      {completionAlert && !isBreakMode && (
        <div className="w-full max-w-lg rounded-xl border border-amber-400/70 bg-amber-950/55 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 text-amber-100 shadow-lg">
          <span>{completionAlert}</span>
          <button
            type="button"
            onClick={() => setCompletionAlert(null)}
            className="px-2 py-0.5 rounded bg-black/50 text-amber-300 text-[10px] font-bold shrink-0"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Cảnh báo bắt buộc bật Camera */}
      {!cameraReady && !isBreakMode && (
        <div className="w-full max-w-lg rounded-xl border border-rose-500/70 bg-rose-950/55 p-3 text-xs flex items-center gap-2 text-rose-200 font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>
            📷 <strong>Bắt buộc bật Thiên Nhãn AI (Camera)</strong> ở bên phải để kích hoạt &amp; duy trì Tụ Linh Pháp Trận Bế Quan!
          </span>
        </div>
      )}

      {/* Away / Phone Warning Banners */}
      {isPausedByAway && (
        <div className="w-full max-w-lg rounded-xl border border-amber-500/70 bg-amber-950/50 p-3 text-xs space-y-1.5 animate-pulse">
          <div className="flex items-center justify-between text-amber-200 font-bold">
            <span className="flex items-center gap-1.5">
              <UserX className="w-4 h-4 text-amber-400" />
              ĐÃ RỜI GHẾ — PHÁP TRẬN TẠM DỪNG!
            </span>
            <span className="font-mono text-red-300">
              {formatMMSS(awaySeconds)} / {formatMMSS(AWAY_ABORT_SECONDS)}
            </span>
          </div>
          <p className="text-[11px] text-amber-300">
            Còn <strong className="text-white">{formatMMSS(secondsUntilNextPenalty)}</strong> nữa sẽ bị phạt{' '}
            <strong className="text-red-300">-20 Tu Vi & -15 Linh Thạch</strong> (Quá 30 phút sẽ hủy phiên)!
          </p>
        </div>
      )}

      {isPausedByPhone && (
        <div className="w-full max-w-lg rounded-xl border border-red-500/70 bg-red-950/50 p-3 text-xs flex items-center gap-2 text-red-200 font-semibold">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>Phát hiện điện thoại! Tụ Linh Pháp Trận đang bị Tâm Ma đóng băng.</span>
        </div>
      )}

      {/* ================================================================= */}
      {/* TỤ LINH PHÁP TRẬN BÁT QUÁI (XIANXIA ROTATING MEDITATION ARRAY)    */}
      {/* ================================================================= */}
      <div className="relative w-72 h-72 flex items-center justify-center my-1">
        {/* Ambient Celestial Glow */}
        <div
          className={`absolute inset-4 rounded-full blur-3xl pointer-events-none transition-colors duration-700 ${
            isPausedByPhone
              ? 'bg-red-600/25'
              : isPausedByAway
              ? 'bg-amber-500/20'
              : isRunning
              ? 'bg-amber-400/20'
              : 'bg-cyan-500/10'
          }`}
        />

        {/* Outer Rotating Bagua Rune Ring */}
        <div
          className={`absolute inset-0 rounded-full border border-dashed border-amber-500/35 flex items-center justify-center pointer-events-none ${
            isRunning && !isPausedByAway && !isPausedByPhone ? 'animate-spin' : ''
          }`}
          style={{ animationDuration: '28s' }}
        >
          <span className="absolute -top-2.5 text-xs text-amber-400/70">☰</span>
          <span className="absolute -bottom-2.5 text-xs text-amber-400/70">☷</span>
          <span className="absolute -left-2.5 text-xs text-amber-400/70">☲</span>
          <span className="absolute -right-2.5 text-xs text-amber-400/70">☵</span>
        </div>

        {/* Inner Counter-Rotating Halo */}
        <div
          className={`absolute inset-4 rounded-full border border-amber-400/20 pointer-events-none ${
            isRunning && !isPausedByAway && !isPausedByPhone ? 'animate-spin' : ''
          }`}
          style={{ animationDuration: '18s', animationDirection: 'reverse' }}
        >
          <div className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fbbf24] absolute -top-1 left-1/2 -translate-x-1/2" />
          <div className="w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee] absolute -bottom-1 left-1/2 -translate-x-1/2" />
        </div>

        {/* SVG Progress Ring */}
        <svg className="w-60 h-60 -rotate-90 relative z-10">
          <defs>
            <linearGradient id="qiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          <circle
            cx="120"
            cy="120"
            r="104"
            stroke="rgba(217,175,86,0.16)"
            strokeWidth="6"
            fill="rgba(5,12,11,0.75)"
          />
          <circle
            cx="120"
            cy="120"
            r="104"
            stroke={
              isPausedByPhone
                ? '#ef4444'
                : isPausedByAway
                ? '#f59e0b'
                : 'url(#qiGradient)'
            }
            strokeWidth="7"
            className="transition-all duration-1000 ease-linear"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 104}
            strokeDashoffset={2 * Math.PI * 104 * (1 - progressPercent / 100)}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Time & Calligraphic Status */}
        <div className="absolute z-20 flex flex-col items-center justify-center text-center">
          <span
            className={`text-[10px] uppercase tracking-[0.22em] font-semibold mb-1 ${
              isBreakMode ? 'text-emerald-300' : 'text-amber-300/80'
            }`}
          >
            {isBreakMode ? '🍵 Giờ Thư Giãn 5p' : 'Tụ Linh Pháp Trận'}
          </span>
          <span className="text-5xl font-mono font-black tracking-tight gold-text drop-shadow-[0_2px_12px_rgba(245,158,11,0.3)]">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
          <span
            className={`text-xs mt-1.5 font-semibold ${
              isBreakMode
                ? 'text-emerald-300'
                : isPausedByAway
                ? 'text-amber-300'
                : isPausedByPhone
                ? 'text-red-300'
                : isRunning
                ? 'text-cyan-300'
                : 'text-slate-400'
            }`}
          >
            {isBreakMode
              ? '🌿 Miễn Phạt Điện Thoại & Rời Ghế'
              : isPausedByAway
              ? '🪑 Rời Ghế • Tạm Dừng'
              : isPausedByPhone
              ? '📱 Tâm Ma • Đóng Băng'
              : isRunning
              ? '✨ Đang Vận Công Hấp Thụ'
              : 'Sẵn Sàng Nhập Định'}
          </span>
          {penaltyCount > 0 && (
            <span className="text-[10px] text-rose-400 mt-0.5">Phạt rời ghế: {penaltyCount} lần</span>
          )}
        </div>
      </div>

      {/* Imperial Action Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            if (!isRunning) {
              if (!cameraReady && !isBreakMode) {
                addToast('📷 Bắt buộc phải bật Thiên Nhãn AI (Camera) mới có thể Vận Công Nhập Định!');
                return;
              }
              setAwaySeconds(0);
              setPenaltyCount(0);
              setCompletionAlert(null);
              if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
                Notification.requestPermission().catch(() => {});
              }
            }
            setIsRunning(!isRunning);
          }}
          className={`px-8 py-3 rounded-xl font-extrabold text-sm flex items-center gap-2 shadow-xl transition-all transform active:scale-95 border ${
            isRunning
              ? 'bg-gradient-to-r from-amber-700 to-orange-600 border-amber-400/60 text-white'
              : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-yellow-200 text-slate-950 hover:brightness-110 shadow-amber-500/25'
          }`}
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-slate-950" />}
          <span>{isRunning ? 'Thu Công Tạm Dừng' : 'Vận Công Nhập Định'}</span>
        </button>

        <button
          onClick={() => {
            setIsRunning(false);
            setAwaySeconds(0);
            setPenaltyCount(0);
            setContinuousSeconds(0);
            lastRewardedSecRef.current = 0;
            setLastRewardBanner(null);
            setTimeLeft(duration);
          }}
          className="p-3 rounded-xl border border-amber-500/30 bg-black/60 hover:bg-slate-900 text-amber-200/80 hover:text-amber-200 transition"
          title="Đặt lại pháp trận & chuỗi liên tục"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Chu Thiên Presets — bỏ 5p thử nghiệm; đổi tab không hủy phiên đang chạy */}
      <div className="flex flex-wrap justify-center gap-2">
        {[
          { label: 'Tiểu Chu Thiên (25p)', val: 25 },
          { label: 'Đại Chu Thiên (50p)', val: 50 },
          { label: 'Tam Chu Thiên (75p)', val: 75 },
        ].map((p) => (
          <button
            key={p.val}
            onClick={() => {
              const newDur = p.val * 60;
              if (newDur === duration) return;
              const elapsed = Math.max(0, duration - timeLeft);

              if (isRunning || elapsed > 0) {
                if (newDur <= elapsed) {
                  addToast(
                    `⚠️ Đạo hữu đã vận công vượt mốc ${p.val} phút rồi, phiên hiện tại vẫn tiếp tục bình thường!`
                  );
                  return;
                }
                setDuration(newDur);
                setTimeLeft(newDur - elapsed);
                addToast(
                  `⏱️ Đã mở rộng mục tiêu lên ${p.val} phút (giữ nguyên ${Math.floor(elapsed / 60)}p đã tu luyện).`
                );
              } else {
                setDuration(newDur);
                setTimeLeft(newDur);
              }
            }}
            className={`text-xs px-4 py-1.5 rounded-lg border transition ${
              duration === p.val * 60
                ? 'xianxia-tab-active font-bold'
                : 'border-slate-800 bg-black/40 text-slate-400 hover:text-amber-100 hover:border-amber-500/40'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Thanh Âm Thanh Tập Trung Khi Bế Quan (Focus Ambience) */}
      <div className="w-full max-w-lg rounded-xl border border-cyan-500/25 bg-black/45 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-cyan-200 mr-1">🎧 Âm Thanh Bế Quan:</span>
          {[
            { id: 'off' as const, label: 'Tắt' },
            { id: 'rain' as const, label: '🌧️ Mưa Rơi' },
            { id: 'wind' as const, label: '🍃 Gió Núi' },
            { id: 'zen' as const, label: '🔔 Chuông Thiền' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectAmbience(opt.id)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition ${
                ambienceMode === opt.id
                  ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {ambienceMode !== 'off' && (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400">🔊</span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={ambienceVol}
              onChange={(e) => handleAmbienceVolChange(parseFloat(e.target.value))}
              className="w-20 accent-cyan-400 cursor-pointer"
              title="Âm lượng nhạc nền bế quan"
            />
          </div>
        )}
      </div>

      {/* Mốc Thưởng 5 Phút & Đại Thưởng 25 Phút Liên Tục */}
      <div className="w-full max-w-lg rounded-xl border border-amber-500/25 bg-black/45 p-3.5 space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-amber-200 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            Chuỗi Liên Tục: <span className="font-mono text-cyan-300">{continuousMinutes} phút</span>
            {completedGrandCycles > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-[10px] text-amber-300 font-bold">
                {completedGrandCycles} Đại Thưởng
              </span>
            )}
          </span>
          <span className="text-[11px] text-slate-300 font-mono">
            Thưởng 5p: <strong className="text-emerald-300">{formatMMSS(secsUntilNextMini)}</strong>
          </span>
        </div>

        {/* 5 Milestone Pips: 5p, 10p, 15p, 20p, 25p (Đại Thưởng) */}
        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((step) => {
            const targetMin = completedGrandCycles * 25 + step * 5;
            const reached = pipsInCurrentCycle >= step;
            const isGrandPip = step === 5;
            return (
              <div
                key={step}
                className={`rounded-lg py-1.5 px-1 text-center border text-[10px] font-bold transition ${
                  reached
                    ? isGrandPip
                      ? 'bg-amber-500/30 border-amber-400 text-amber-200'
                      : 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                    : isGrandPip
                    ? 'bg-amber-950/30 border-amber-500/35 text-amber-300/80'
                    : 'bg-slate-950/60 border-slate-800 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-center gap-0.5">
                  {isGrandPip ? <Trophy className="w-3 h-3" /> : <Gift className="w-3 h-3" />}
                  <span>{targetMin}p</span>
                </div>
                <div className="text-[9px] font-normal opacity-80 mt-0.5">
                  {isGrandPip ? 'Đại Thưởng' : 'Thưởng'}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>Cứ 5p thưởng Linh Thạch + Tu Vi + Vật phẩm</span>
          <span className="font-mono text-amber-300">
            Mốc {nextGrandMinute}p: {formatMMSS(secsUntilNextGrand)}
          </span>
        </div>

        {/* Bậc Đại Thưởng 25p < 50p < 75p */}
        <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-amber-500/15 text-[10px]">
          <div
            className={`rounded-lg px-2 py-1.5 border text-center ${
              completedGrandCycles >= 1
                ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200'
                : 'bg-black/40 border-slate-800 text-slate-300'
            }`}
          >
            <div className="font-bold text-amber-300">🏆 25p (x1.0)</div>
            <div className="text-[9px] text-slate-400">+60 Thạch • +150 Tu Vi</div>
          </div>
          <div
            className={`rounded-lg px-2 py-1.5 border text-center ${
              completedGrandCycles >= 2
                ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200'
                : 'bg-amber-950/25 border-amber-500/35 text-amber-100'
            }`}
          >
            <div className="font-bold text-amber-200">👑 50p (x1.9)</div>
            <div className="text-[9px] text-amber-300/80">+130 Thạch • +280 Tu Vi</div>
          </div>
          <div
            className={`rounded-lg px-2 py-1.5 border text-center ${
              completedGrandCycles >= 3
                ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200'
                : 'bg-rose-950/25 border-rose-500/35 text-rose-100'
            }`}
          >
            <div className="font-bold text-rose-300">🔥 75p (x2.8)</div>
            <div className="text-[9px] text-rose-300/80">+224 Thạch • +420 Tu Vi</div>
          </div>
        </div>

        {lastRewardBanner && (
          <div className="rounded-lg bg-emerald-950/50 border border-emerald-500/40 px-2.5 py-1.5 text-[11px] text-emerald-200 leading-relaxed">
            {lastRewardBanner}
          </div>
        )}
      </div>

      {/* Tu Vi Progress & Breakthrough */}
      <div className="w-full max-w-lg pt-3 border-t border-amber-500/20">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-amber-200/90 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Linh Khí Tích Tụ (Tu Vi)
          </span>
          <span className="font-mono text-amber-300 font-bold">
            {profile.tu_vi_exp} / {profile.tu_vi_max} EXP
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-black/70 border border-amber-500/30 overflow-hidden mb-3">
          <div
            className="h-full bg-gradient-to-r from-amber-600 via-yellow-400 to-cyan-300 transition-all duration-500 rounded-full"
            style={{ width: `${Math.min(100, (profile.tu_vi_exp / profile.tu_vi_max) * 100)}%` }}
          />
        </div>

        {(() => {
          const req = getBreakthroughRequirement(profile);
          const currency =
            profile.faction === 'NguThu' ? profile.inventory.linh_thach : profile.inventory.nguyen_thach;
          const currencyName = profile.faction === 'NguThu' ? 'Linh Thạch' : 'Nguyên Thạch';

          const handleQuickCraft = () => {
            if (!req) return;
            if (currency < req.artifact.craftCost) {
              addToast(`⚠️ Cần ${req.artifact.craftCost} ${currencyName} để luyện chế ${req.artifact.name}!`);
              return;
            }
            setProfile((prev) => {
              const inv = { ...prev.inventory };
              if (prev.faction === 'NguThu') inv.linh_thach -= req.artifact.craftCost;
              else inv.nguyen_thach -= req.artifact.craftCost;
              return modifyBreakthroughItem({ ...prev, inventory: inv }, req.artifact.id, 1);
            });
            addToast(`🔥 Luyện chế thành công +1 ${req.artifact.icon} [${req.artifact.name}]!`);
          };

          return (
            <div className="space-y-2">
              {req && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div>
                    <span className="text-amber-200 font-bold">
                      🔒 Đột phá {req.artifact.targetRealmName} cần:{' '}
                    </span>
                    <span
                      className={
                        req.owned >= req.odds.minRequired
                          ? 'text-emerald-300 font-black'
                          : 'text-rose-300 font-black'
                      }
                    >
                      {req.artifact.icon} {req.artifact.name} ({req.owned}/{req.odds.minRequired} tối thiểu • Tỉ lệ gốc {req.odds.baseChancePct}%)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickCraft}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/50 text-amber-200 font-bold transition"
                  >
                    🔥 Luyện Chế (+1 • {req.artifact.craftCost} {currencyName})
                  </button>
                </div>
              )}

              {canBreakthrough && (
                <button
                  onClick={onBreakthrough}
                  className={`w-full py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg transition ${
                    req && req.owned < req.odds.minRequired
                      ? 'bg-slate-800 border border-rose-500/50 text-rose-200 hover:bg-slate-700'
                      : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 shadow-amber-500/30 animate-pulse'
                  }`}
                >
                  <Zap className="w-4 h-4" />
                  {req && req.owned < req.odds.minRequired
                    ? `🔒 CẦN TỐI THIỂU ${req.odds.minRequired} ${req.artifact.name.toUpperCase()} (${req.owned}/${req.odds.minRequired}) — CHƯA THỂ ĐỘT PHÁ`
                    : '⚡ TU VI VIÊN MÃN — KHAI THÔNG KINH MẠCH ĐỘT PHÁ NGAY!'}
                </button>
              )}
            </div>
          );
        })()}

        {aptitude.multiplier < 1 && (
          <p className="text-[11px] text-amber-300/80 text-center mt-2 flex items-center justify-center gap-1">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            Tư chất hiện tại thấp ({aptitude.multiplier}x)! Hãy vào <strong>Cốt Truyện</strong> để Tẩy Tủy hoặc dùng Cấm Thuật cải mệnh!
          </p>
        )}
      </div>
    </div>
  );
};
