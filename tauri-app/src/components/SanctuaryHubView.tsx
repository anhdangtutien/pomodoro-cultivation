import React, { useEffect, useState } from 'react';
import { PlayerProfile } from '../types';
import { fetchCloudLeaderboard, isSupabaseConfigured } from '../services/supabaseClient';
import { BarChart3, Calendar, CheckCircle2, Crown, Flame, Gift, Skull, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx } from '../utils/soundEngine';
import { rollGuaranteedSSR } from '../data/gachaPool';

interface SanctuaryHubViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getLast7Days(): Array<{ key: string; label: string }> {
  const days: Array<{ key: string; label: string }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = i === 0 ? 'Hôm nay' : `${d.getDate()}/${d.getMonth() + 1}`;
    days.push({ key, label });
  }
  return days;
}

export const AVATAR_FRAMES: Array<{
  id: 'jade' | 'gold' | 'violet' | 'celestial';
  name: string;
  reqText: string;
  ringClass: string;
  unlocked: (p: PlayerProfile) => boolean;
}> = [
  {
    id: 'jade',
    name: 'Ngọc Bích Tân Thủ',
    reqText: 'Mở khóa mặc định',
    ringClass: 'ring-2 ring-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.45)]',
    unlocked: () => true,
  },
  {
    id: 'gold',
    name: 'Kim Đan Hoàng Kim',
    reqText: 'Tổng bế quan ≥ 50 phút',
    ringClass: 'ring-3 ring-amber-400 shadow-[0_0_22px_rgba(251,191,36,0.65)]',
    unlocked: (p) => p.total_focus_minutes >= 50,
  },
  {
    id: 'violet',
    name: 'Thái Cổ Tử Tiêu',
    reqText: 'Thắng ≥ 3 trận Lôi Đài hoặc 3 ngày chuỗi',
    ringClass: 'ring-3 ring-purple-400 shadow-[0_0_24px_rgba(192,132,252,0.7)]',
    unlocked: (p) => p.win_count >= 3 || p.current_streak_days >= 3,
  },
  {
    id: 'celestial',
    name: 'Vô Thượng Đạo Tôn',
    reqText: 'Tổng bế quan ≥ 150 phút hoặc ELO ≥ 1200',
    ringClass: 'ring-3 ring-yellow-300 shadow-[0_0_30px_rgba(253,224,71,0.85)]',
    unlocked: (p) => p.total_focus_minutes >= 150 || p.elo_rating >= 1200,
  },
];

export const SanctuaryHubView: React.FC<SanctuaryHubViewProps> = ({
  profile,
  setProfile,
  addToast,
}) => {
  const [subTab, setSubTab] = useState<'checkin' | 'quests' | 'stats' | 'boss' | 'frames'>('checkin');
  const [serverTotalPower, setServerTotalPower] = useState<number>(0);

  const isNguThu = profile.faction === 'NguThu';
  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';
  const todayKey = getTodayKey();
  const currentMonthKey = todayKey.slice(0, 7); // YYYY-MM

  // =========================================================================
  // 0. ĐIỂM DANH TÂN THỦ 7 NGÀY (1 LẦN DUY NHẤT) & HÀNG THÁNG 28 NGÀY
  // =========================================================================
  const newbieDays = profile.newbie_checkin_days || 0;
  const newbieDone = newbieDays >= 7;
  const canClaimNewbieToday = !newbieDone && profile.newbie_checkin_last_date !== todayKey;

  const monthlyDays =
    profile.monthly_checkin_month === currentMonthKey ? profile.monthly_checkin_days || 0 : 0;
  const canClaimMonthlyToday =
    monthlyDays < 28 && profile.monthly_checkin_last_date !== todayKey;

  const NEWBIE_7_DAYS = [
    { day: 1, label: '150 Thạch', stones: 150, exp: 100, tickets: 0, isSSR: false },
    { day: 2, label: '2 Vé Quay', stones: 50, exp: 80, tickets: 2, isSSR: false },
    { day: 3, label: '250 Thạch', stones: 250, exp: 150, tickets: 0, isSSR: false },
    { day: 4, label: '3 Vé Quay', stones: 80, exp: 120, tickets: 3, isSSR: false },
    { day: 5, label: '400 Thạch', stones: 400, exp: 200, tickets: 0, isSSR: false },
    { day: 6, label: '5 Vé Quay', stones: 100, exp: 180, tickets: 5, isSSR: false },
    { day: 7, label: '🌟 TẶNG SSR', stones: 200, exp: 300, tickets: 0, isSSR: true },
  ];

  const grantSSRToProfile = (prev: PlayerProfile): { next: PlayerProfile; rewardName: string } => {
    const reward = rollGuaranteedSSR(prev.faction);
    const activePets = [...prev.active_pets];
    const petStorage = [...(prev.pet_storage || [])];
    const activeGus = [...prev.active_gus];
    const guStorage = [...(prev.gu_storage || [])];

    if (reward.kind === 'pet' && reward.pet) {
      if (activePets.length < 3) activePets.push(reward.pet);
      else petStorage.push(reward.pet);
    } else if (reward.kind === 'gu' && reward.gu) {
      if (activeGus.length < 3) activeGus.push(reward.gu);
      else guStorage.push(reward.gu);
    }

    return {
      next: {
        ...prev,
        active_pets: activePets,
        pet_storage: petStorage,
        active_gus: activeGus,
        gu_storage: guStorage,
      },
      rewardName: reward.name,
    };
  };

  const handleClaimNewbieCheckin = () => {
    if (!canClaimNewbieToday) return;
    const nextDay = newbieDays + 1;
    const cfg = NEWBIE_7_DAYS[nextDay - 1];
    if (!cfg) return;

    sfx.playVictory();
    confetti({ particleCount: cfg.isSSR ? 200 : 90, spread: cfg.isSSR ? 105 : 70, origin: { y: 0.5 } });

    let grantedSSRName = '';
    setProfile((prev) => {
      let updated: PlayerProfile = {
        ...prev,
        newbie_checkin_days: nextDay,
        newbie_checkin_last_date: todayKey,
        tu_vi_exp: prev.tu_vi_exp + cfg.exp,
        free_gacha_tickets: (prev.free_gacha_tickets || 0) + cfg.tickets,
        inventory: {
          ...prev.inventory,
          linh_thach: prev.inventory.linh_thach + cfg.stones,
          nguyen_thach: prev.inventory.nguyen_thach + cfg.stones,
        },
      };
      if (cfg.isSSR) {
        const res = grantSSRToProfile(updated);
        updated = res.next;
        grantedSSRName = res.rewardName;
      }
      return updated;
    });

    if (cfg.isSSR) {
      addToast(`🌟 ĐIỂM DANH TÂN THỦ NGÀY 7 THÀNH CÔNG! Nhận ngay SSR [${grantedSSRName || 'Thần Thú / Cổ Trùng SSR'}]!`);
    } else {
      addToast(`🎁 Điểm danh Tân Thủ Ngày ${nextDay}/7: +${cfg.stones} ${currencyLabel}${cfg.tickets ? `, +${cfg.tickets} Vé Quay` : ''}, +${cfg.exp} Tu Vi!`);
    }
  };

  const handleClaimMonthlyCheckin = () => {
    if (!canClaimMonthlyToday) return;
    const nextDay = monthlyDays + 1;
    const isWeek2 = nextDay === 14;
    const isWeek4 = nextDay === 28;
    const isMinorMilestone = nextDay === 7 || nextDay === 21;

    const stones = isWeek4 ? 300 : isWeek2 ? 150 : isMinorMilestone ? 200 : 60 + nextDay * 5;
    const exp = isWeek4 ? 300 : isWeek2 ? 200 : 50 + nextDay * 4;
    const tickets = isWeek2 ? 10 : isMinorMilestone ? 2 : 0;

    sfx.playVictory();
    confetti({ particleCount: isWeek4 || isWeek2 ? 180 : 75, spread: isWeek4 || isWeek2 ? 100 : 65, origin: { y: 0.5 } });

    let grantedSSRName = '';
    setProfile((prev) => {
      let updated: PlayerProfile = {
        ...prev,
        monthly_checkin_month: currentMonthKey,
        monthly_checkin_days: nextDay,
        monthly_checkin_last_date: todayKey,
        tu_vi_exp: prev.tu_vi_exp + exp,
        free_gacha_tickets: (prev.free_gacha_tickets || 0) + tickets,
        inventory: {
          ...prev.inventory,
          linh_thach: prev.inventory.linh_thach + stones,
          nguyen_thach: prev.inventory.nguyen_thach + stones,
        },
      };
      if (isWeek4) {
        const res = grantSSRToProfile(updated);
        updated = res.next;
        grantedSSRName = res.rewardName;
      }
      return updated;
    });

    if (isWeek4) {
      addToast(`🌟 MỐC TUẦN 4 (NGÀY 28) THÁNG ${currentMonthKey}! Nhận ngay SSR [${grantedSSRName || 'Thần Thú / Cổ Trùng SSR'}]!`);
    } else if (isWeek2) {
      addToast(`🎟️ MỐC TUẦN 2 (NGÀY 14) THÁNG ${currentMonthKey}! Nhận ngay +10 LƯỢT QUAY TỤ BẢO BỒN MIỄN PHÍ!`);
    } else {
      addToast(`📅 Điểm danh Tháng Ngày ${nextDay}/28: +${stones} ${currencyLabel}${tickets ? `, +${tickets} Vé Quay` : ''}, +${exp} Tu Vi!`);
    }
  };

  const dailySessions = profile.daily_quests_date === todayKey ? profile.daily_sessions_today || 0 : 0;
  const dailyWins = profile.daily_quests_date === todayKey ? profile.daily_wins_today || 0 : 0;
  const claimedToday = profile.daily_quests_date === todayKey ? profile.daily_quests_claimed || [] : [];

  // Lấy tổng lực toàn server từ Supabase để tính tiến độ Boss Tâm Ma Toàn Server
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    fetchCloudLeaderboard().then((entries) => {
      const totalCp = entries.reduce((sum, e) => sum + e.combat_power, 0);
      setServerTotalPower(totalCp);
    });
  }, []);

  // =========================================================================
  // 1. NHIỆM VỤ NGÀY
  // =========================================================================
  const dailyQuests = [
    {
      id: 'q-pomo-1',
      title: 'Tĩnh Tâm Nhập Định (1 phiên 25p)',
      desc: 'Hoàn thành 1 chu kỳ 25 phút Bế Quan Pomodoro hôm nay.',
      progress: Math.min(1, dailySessions),
      target: 1,
      rewardText: `+60 ${currencyLabel} • +80 Tu Vi`,
      stones: 60,
      exp: 80,
    },
    {
      id: 'q-pomo-2',
      title: 'Đại Chu Thiên Viên Mãn (2 phiên 25p)',
      desc: 'Hoàn thành 2 chu kỳ 25 phút hôm nay để nhận 1 Vé Quay Tụ Bảo Bồn miễn phí!',
      progress: Math.min(2, dailySessions),
      target: 2,
      rewardText: `🎟️ 1 Vé Quay Miễn Phí • +120 Tu Vi`,
      stones: 40,
      exp: 120,
      tickets: 1,
    },
    {
      id: 'q-win-1',
      title: 'Thực Chiến Luận Đạo (1 chiến thắng)',
      desc: 'Thắng 1 trận Cốt Truyện hoặc Lôi Đài hôm nay.',
      progress: Math.min(1, dailyWins),
      target: 1,
      rewardText: `+70 ${currencyLabel} • +2 Thiên Niên Độc Thảo`,
      stones: 70,
      exp: 60,
      bonusHerb: 2,
    },
  ];

  const handleClaimQuest = (q: (typeof dailyQuests)[number]) => {
    if (claimedToday.includes(q.id) || q.progress < q.target) return;
    sfx.playVictory();
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.55 } });
    setProfile((prev) => ({
      ...prev,
      tu_vi_exp: prev.tu_vi_exp + q.exp,
      free_gacha_tickets: (prev.free_gacha_tickets || 0) + ((q as { tickets?: number }).tickets || 0),
      daily_quests_date: todayKey,
      daily_quests_claimed: [...(prev.daily_quests_date === todayKey ? prev.daily_quests_claimed || [] : []), q.id],
      inventory: {
        ...prev.inventory,
        linh_thach: prev.inventory.linh_thach + q.stones,
        nguyen_thach: prev.inventory.nguyen_thach + q.stones,
        food_thien_nien_doc: prev.inventory.food_thien_nien_doc + (q.bonusHerb || 0),
      },
    }));
    addToast(`🎁 Đã nhận thưởng nhiệm vụ [${q.title}]: ${q.rewardText}!`);
  };

  // =========================================================================
  // 2. BIỂU ĐỒ THỐNG KÊ BẾ QUAN 7 NGÀY
  // =========================================================================
  const last7 = getLast7Days();
  const focusLog = profile.daily_focus_log || {};
  const chartData = last7.map((d) => ({
    ...d,
    mins: focusLog[d.key] || (d.key === todayKey ? Math.min(profile.total_focus_minutes, dailySessions * 25) : 0),
  }));
  const maxMins = Math.max(25, ...chartData.map((d) => d.mins));

  // =========================================================================
  // 3. BOSS TÂM MA TOÀN SERVER (WORLD BOSS)
  // =========================================================================
  const WORLD_BOSS_MAX_HP = 50000;
  const myDamage = (profile.world_boss_damage || 0) + profile.focus_sessions_completed * 500;
  const totalServerDmg = Math.min(WORLD_BOSS_MAX_HP, myDamage + Math.floor(serverTotalPower * 1.4));
  const bossHpLeft = Math.max(0, WORLD_BOSS_MAX_HP - totalServerDmg);
  const claimedBossMilestones = profile.world_boss_claimed_milestones || [];

  const bossMilestones = [
    { dmg: 500, stones: 80, label: 'Mốc 500 DMG (1 phiên 25p)' },
    { dmg: 1500, stones: 150, label: 'Mốc 1,500 DMG (3 phiên 25p)' },
    { dmg: 3000, stones: 280, label: 'Mốc 3,000 DMG (6 phiên 25p)' },
  ];

  const handleClaimWorldBossReward = (dmgReq: number, stones: number) => {
    if (myDamage < dmgReq || claimedBossMilestones.includes(dmgReq)) return;
    sfx.playVictory();
    confetti({ particleCount: 110, spread: 80, origin: { y: 0.5 } });
    setProfile((prev) => ({
      ...prev,
      world_boss_claimed_milestones: [...(prev.world_boss_claimed_milestones || []), dmgReq],
      inventory: {
        ...prev.inventory,
        linh_thach: prev.inventory.linh_thach + stones,
        nguyen_thach: prev.inventory.nguyen_thach + stones,
      },
    }));
    addToast(`🏆 Đã mở Rương Boss Tâm Ma Toàn Server: +${stones} ${currencyLabel}!`);
  };

  return (
    <div className="space-y-4">
      {/* Sub-navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {[
          { id: 'checkin' as const, label: '📅 Điểm Danh' },
          { id: 'quests' as const, label: '🎁 Nhiệm Vụ Ngày' },
          { id: 'stats' as const, label: '📊 Biểu Đồ Bế Quan' },
          { id: 'boss' as const, label: '👹 Boss Toàn Server' },
          { id: 'frames' as const, label: '👑 Khung Avatar' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`py-2.5 px-2.5 rounded-xl text-xs font-extrabold border transition ${
              subTab === t.id
                ? 'xianxia-tab-active'
                : 'border-slate-800 bg-black/50 text-slate-400 hover:text-amber-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 0: ĐIỂM DANH TÂN THỦ 7 NGÀY & HÀNG THÁNG 28 NGÀY */}
      {subTab === 'checkin' && (
        <div className="space-y-4">
          {/* 1. ĐIỂM DANH TÂN THỦ 7 NGÀY (CHỈ 1 LẦN DUY NHẤT) */}
          <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-[#161006] via-[#0c1411] to-[#070d0c] p-4 space-y-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-amber-200 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Điểm Danh Tân Thủ 7 Ngày (1 Lần Duy Nhất Khi Lập Tài Khoản)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Điểm danh đủ 7 ngày nhận ngay <strong className="text-amber-300">1 {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} SSR</strong> miễn phí!
                </p>
              </div>
              {newbieDone ? (
                <span className="px-3 py-1.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Đã Hoàn Tất (7/7)
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!canClaimNewbieToday}
                  onClick={handleClaimNewbieCheckin}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                    canClaimNewbieToday
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 hover:brightness-110 shadow-lg shadow-amber-500/25'
                      : 'bg-slate-900 border border-slate-700 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {canClaimNewbieToday
                    ? `✨ Nhận Ngày ${newbieDays + 1}/7`
                    : `✅ Đã Điểm Danh Hôm Nay (${newbieDays}/7)`}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
              {NEWBIE_7_DAYS.map((item) => {
                const claimed = newbieDays >= item.day;
                const isNext = !newbieDone && newbieDays + 1 === item.day;
                return (
                  <div
                    key={item.day}
                    className={`rounded-xl border p-2.5 text-center flex flex-col items-center justify-between gap-1 ${
                      claimed
                        ? 'border-emerald-500/50 bg-emerald-950/35 text-emerald-200'
                        : item.isSSR
                        ? 'border-amber-400 bg-gradient-to-b from-amber-950/70 to-black text-amber-200 shadow-lg shadow-amber-500/20'
                        : isNext
                        ? 'border-amber-400/70 bg-amber-950/30 text-amber-100'
                        : 'border-slate-800 bg-black/45 text-slate-400'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase">Ngày {item.day}</span>
                    <span className={`text-xs font-black ${item.isSSR ? 'text-yellow-300' : ''}`}>
                      {item.label}
                    </span>
                    <span className="text-[10px] font-mono">
                      {claimed ? '✅ Đã nhận' : isNext ? '🎁 Hôm nay' : '🔒'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. ĐIỂM DANH HÀNG THÁNG 28 NGÀY (TUẦN 2: 10 LƯỢT QUAY • TUẦN 4: SSR) */}
          <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#071514] via-[#091218] to-[#070b10] p-4 space-y-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-cyan-200 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  Điểm Danh Hàng Tháng ({currentMonthKey}) — {monthlyDays}/28 Ngày
                </h3>
                <p className="text-[11px] text-slate-400">
                  Mốc <strong className="text-amber-300">Tuần 2 (Ngày 14): +10 Lượt Quay Tụ Bảo Bồn</strong> • Mốc <strong className="text-yellow-300">Tuần 4 (Ngày 28): +1 {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} SSR</strong>!
                </p>
              </div>

              <button
                type="button"
                disabled={!canClaimMonthlyToday}
                onClick={handleClaimMonthlyCheckin}
                className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                  canClaimMonthlyToday
                    ? 'bg-gradient-to-r from-cyan-500 to-emerald-400 text-slate-950 hover:brightness-110 shadow-lg shadow-cyan-500/25'
                    : 'bg-slate-900 border border-slate-700 text-slate-400 cursor-not-allowed'
                }`}
              >
                {monthlyDays >= 28
                  ? '🏆 Đã Đủ 28/28 Ngày Tháng Này'
                  : canClaimMonthlyToday
                  ? `📅 Điểm Danh Ngày ${monthlyDays + 1}/28`
                  : `✅ Đã Điểm Danh Hôm Nay (${monthlyDays}/28)`}
              </button>
            </div>

            {/* 4 Thanh Mốc Tuần Nổi Bật */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { week: 1, day: 7, title: 'Tuần 1 (Ngày 7)', reward: '🎟️ +2 Vé & 200 Thạch', highlight: false },
                { week: 2, day: 14, title: 'Tuần 2 (Ngày 14)', reward: '🎟️ +10 Lượt Quay!', highlight: true },
                { week: 3, day: 21, title: 'Tuần 3 (Ngày 21)', reward: '🎟️ +2 Vé & 200 Thạch', highlight: false },
                { week: 4, day: 28, title: 'Tuần 4 (Ngày 28)', reward: '🌟 Tặng 1 SSR!', highlight: true },
              ].map((m) => {
                const reached = monthlyDays >= m.day;
                return (
                  <div
                    key={m.week}
                    className={`rounded-xl border p-2.5 text-center ${
                      reached
                        ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-200'
                        : m.highlight
                        ? 'border-amber-400/60 bg-amber-950/35 text-amber-200'
                        : 'border-slate-800 bg-black/50 text-slate-300'
                    }`}
                  >
                    <div className="text-[10px] font-bold opacity-85">{m.title}</div>
                    <div className="text-xs font-black mt-0.5">{m.reward}</div>
                    <div className="text-[10px] font-mono mt-0.5">
                      {reached ? '✅ Đã đạt' : `${Math.min(monthlyDays, m.day)}/${m.day}`}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Lưới 28 Ngày Điểm Danh */}
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => {
                const claimed = monthlyDays >= d;
                const isNext = monthlyDays + 1 === d && canClaimMonthlyToday;
                const isSpecial = d === 14 || d === 28;
                return (
                  <div
                    key={d}
                    className={`rounded-lg border py-1.5 px-1 text-center text-[10px] font-bold ${
                      claimed
                        ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300'
                        : isSpecial
                        ? 'border-amber-400/80 bg-amber-950/45 text-amber-200'
                        : isNext
                        ? 'border-cyan-400 bg-cyan-950/40 text-cyan-100'
                        : 'border-slate-800/80 bg-black/40 text-slate-500'
                    }`}
                  >
                    <div>N{d}</div>
                    <div className="text-[9px] truncate">
                      {claimed ? '✅' : d === 14 ? '🎟️x10' : d === 28 ? '🌟SSR' : d === 7 || d === 21 ? '🎟️x2' : '💎'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: NHIỆM VỤ NGÀY */}
      {subTab === 'quests' && (
        <div className="space-y-3">
          {dailyQuests.map((q) => {
            const done = q.progress >= q.target;
            const claimed = claimedToday.includes(q.id);
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-amber-500/25 bg-[#081210]/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-amber-400 shrink-0" />
                    <h3 className="text-sm font-extrabold text-amber-100">{q.title}</h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 border border-slate-700 text-cyan-300">
                      {q.progress}/{q.target}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{q.desc}</p>
                  <p className="text-[11px] font-bold text-emerald-300">{q.rewardText}</p>
                </div>

                <button
                  type="button"
                  disabled={!done || claimed}
                  onClick={() => handleClaimQuest(q)}
                  className={`px-4 py-2 rounded-xl text-xs font-black shrink-0 transition ${
                    claimed
                      ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                      : done
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-lg hover:brightness-110'
                      : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {claimed ? '✅ Đã Nhận' : done ? 'Nhận Thưởng' : 'Chưa Đạt'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: BIỂU ĐỒ THỐNG KÊ BẾ QUAN 7 NGÀY */}
      {subTab === 'stats' && (
        <div className="rounded-2xl border border-amber-500/30 bg-[#07110f]/90 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black text-amber-100 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                Thống Kê Bế Quan 7 Ngày Gần Nhất
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Mỗi phút tập trung ngoài đời thật được khắc ghi vào Đạo Đồ của bạn!
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-3 py-1.5 rounded-xl bg-black/60 border border-cyan-500/35 text-cyan-300 font-bold">
                Tổng: {profile.total_focus_minutes} phút
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-black/60 border border-amber-500/35 text-amber-300 font-bold">
                Chu kỳ 25p: {profile.focus_sessions_completed}
              </span>
            </div>
          </div>

          <div className="h-52 flex items-end justify-between gap-2 pt-6 px-2 bg-black/40 rounded-xl border border-slate-800/80">
            {chartData.map((d) => {
              const pct = Math.max(6, Math.round((d.mins / maxMins) * 100));
              return (
                <div key={d.key} className="flex-1 flex flex-col items-center h-full justify-end gap-1.5 pb-2">
                  <span className="text-[10px] font-mono font-bold text-amber-300">
                    {d.mins > 0 ? `${d.mins}p` : ''}
                  </span>
                  <div
                    className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-cyan-600 via-emerald-400 to-amber-300 transition-all duration-500 shadow-[0_0_12px_rgba(34,211,238,0.3)]"
                    style={{ height: `${d.mins > 0 ? pct : 4}%`, opacity: d.mins > 0 ? 1 : 0.25 }}
                  />
                  <span className="text-[10px] text-slate-400 font-medium">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: BOSS TÂM MA TOÀN SERVER (WORLD BOSS) */}
      {subTab === 'boss' && (
        <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-b from-rose-950/35 via-[#091210] to-[#050a09] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-rose-950/80 border-2 border-rose-400 flex items-center justify-center shadow-lg">
                <Skull className="w-8 h-8 text-rose-300 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-rose-300 font-black">
                  Sự Kiện Toàn Server • Chung Tay Bế Quan
                </span>
                <h3 className="text-lg font-black text-white">Cửu U Tâm Ma Đế (World Boss)</h3>
                <p className="text-xs text-slate-300">
                  Mỗi phiên Pomodoro 25p của mọi tu sĩ trên Supabase tự động giáng <strong className="text-amber-300">500 DMG</strong> lên Boss!
                </p>
              </div>
            </div>
            <div className="text-right font-mono">
              <div className="text-[10px] text-slate-400">Đóng góp của bạn</div>
              <div className="text-base font-black text-amber-300 flex items-center gap-1 justify-end">
                <Flame className="w-4 h-4 text-orange-400" /> {myDamage.toLocaleString()} DMG
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-rose-300 font-bold">HP Boss Toàn Server</span>
              <span className="text-white font-bold">
                {bossHpLeft.toLocaleString()} / {WORLD_BOSS_MAX_HP.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-3.5 rounded-full bg-black border border-rose-500/45 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-700 via-rose-500 to-amber-400 transition-all duration-500"
                style={{ width: `${Math.max(0, (bossHpLeft / WORLD_BOSS_MAX_HP) * 100)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            {bossMilestones.map((m) => {
              const reached = myDamage >= m.dmg;
              const claimed = claimedBossMilestones.includes(m.dmg);
              return (
                <button
                  key={m.dmg}
                  type="button"
                  disabled={!reached || claimed}
                  onClick={() => handleClaimWorldBossReward(m.dmg, m.stones)}
                  className={`p-3 rounded-xl border text-left transition ${
                    claimed
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                      : reached
                      ? 'bg-amber-950/50 hover:bg-amber-900/60 border-amber-400 text-amber-100 shadow-lg'
                      : 'bg-black/50 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="text-xs font-extrabold">{m.label}</div>
                  <div className="text-[11px] font-mono text-amber-300 mt-1">
                    {claimed ? '✅ Đã mở rương' : `🎁 +${m.stones} ${currencyLabel}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: KHUNG AVATAR VINH DANH */}
      {subTab === 'frames' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {AVATAR_FRAMES.map((fr) => {
            const isUnlocked = fr.unlocked(profile);
            const isEquipped = (profile.avatar_frame || 'jade') === fr.id;
            return (
              <div
                key={fr.id}
                className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${
                  isEquipped
                    ? 'border-amber-400 bg-amber-950/30'
                    : 'border-slate-800 bg-[#081210]/90'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center ${fr.ringClass}`}>
                    <Crown className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-white">{fr.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{fr.reqText}</div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!isUnlocked || isEquipped}
                  onClick={() => {
                    setProfile((prev) => ({ ...prev, avatar_frame: fr.id }));
                    addToast(`👑 Đã trang bị khung [${fr.name}]!`);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    isEquipped
                      ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                      : isUnlocked
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      : 'bg-slate-900 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  {isEquipped ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đang Dùng
                    </span>
                  ) : isUnlocked ? (
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Trang Bị
                    </span>
                  ) : (
                    'Chưa Mở'
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
