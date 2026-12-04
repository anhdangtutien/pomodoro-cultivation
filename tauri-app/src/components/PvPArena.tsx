import React, { useEffect, useState } from 'react';
import { PlayerProfile, Faction } from '../types';
import { getPetArt, getGuArt } from '../utils/petAssets';
import {
  TopDownBossArena,
  CustomEnemySpec,
  CustomEnemyAssistSpec,
} from './TopDownBossArena';
import { StoryBoss } from '../data/storyEngine';
import { resolveTeamCombo } from '../data/combatSkills';
import {
  getTodayAutoBattleCharges,
  consumeAutoBattleCharge,
  ARENA_SKIP_ITEM_ID,
  getOwnedBreakthroughItemCount,
  modifyBreakthroughItem,
} from '../data/realmSystem';
import { Swords, Trophy, Flame, Shield, Sparkles, Clock, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PvPArenaProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

const ARENA_COOLDOWN_MS = 5 * 60 * 1000;

interface RivalPreset {
  id: string;
  ownerName: string;
  faction: Faction;
  realm: string;
  elo: number;
  rewardElo: number;
  rewardStones: number;
  rewardExp: number;
  leadSpecies: string;
  squad: Array<{
    slotIndex: number;
    name: string;
    species: string;
    hpMult: number;
    atkMult: number;
    defMult: number;
    rarity?: string;
    isBoss?: boolean;
  }>;
  assistMember?: CustomEnemyAssistSpec | null;
}

const RIVAL_PRESETS: RivalPreset[] = [
  {
    id: 'phuong-chinh',
    ownerName: 'Cổ Nguyệt Phương Chính',
    faction: 'CoSu',
    realm: 'Nhị Chuyển Đỉnh Phong • Tam Cổ Nguyệt Ảnh',
    elo: 1120,
    rewardElo: 22,
    rewardStones: 55,
    rewardExp: 65,
    leadSpecies: 'Nguyệt Mang Cổ',
    squad: [
      { slotIndex: 0, name: 'Thiết Bì Cổ', species: 'Thiết Bì Cổ', hpMult: 0.92, atkMult: 0.82, defMult: 1.15, rarity: 'R' },
      { slotIndex: 1, name: 'Nguyệt Mang Cổ', species: 'Nguyệt Mang Cổ', hpMult: 1.2, atkMult: 1.12, defMult: 1.0, rarity: 'SR', isBoss: true },
      { slotIndex: 2, name: 'Ám Ảnh Độn Cổ', species: 'Ám Ảnh Độn Cổ', hpMult: 0.85, atkMult: 1.1, defMult: 0.9, rarity: 'R' },
    ],
    assistMember: null,
  },
  {
    id: 'bach-ngung-bang',
    ownerName: 'Bạch Ngưng Băng',
    faction: 'CoSu',
    realm: 'Tam Chuyển Đỉnh Phong • Băng Nguyệt Liên Trận',
    elo: 1340,
    rewardElo: 30,
    rewardStones: 75,
    rewardExp: 90,
    leadSpecies: 'Băng Phách Tiên Cốt Cổ',
    squad: [
      { slotIndex: 0, name: 'Băng Phách Tiên Cốt Cổ', species: 'Băng Phách Tiên Cốt Cổ', hpMult: 1.3, atkMult: 1.12, defMult: 1.3, rarity: 'SSR', isBoss: true },
      { slotIndex: 1, name: 'Bạch Cốt Thuẫn Cổ', species: 'Bạch Cốt Thuẫn Cổ', hpMult: 1.12, atkMult: 0.92, defMult: 1.22, rarity: 'SR' },
      { slotIndex: 2, name: 'Nguyệt Mang Cổ', species: 'Nguyệt Mang Cổ', hpMult: 1.0, atkMult: 1.18, defMult: 0.96, rarity: 'SR' },
    ],
    assistMember: {
      name: 'Xuân Thu Thiền (Tàn Ảnh)',
      species: 'Xuân Thu Thiền (Tàn Ảnh)',
      faction: 'CoSu',
      effectLabel: 'Tăng +10% Khiên & Hồi 6% HP mỗi 2 lượt',
    },
  },
  {
    id: 'tieu-viem',
    ownerName: 'Tiêu Viêm (Viêm Đế)',
    faction: 'NguThu',
    realm: 'Kim Đan Trung Kỳ • Tứ Thú Phần Thiên Trận',
    elo: 1520,
    rewardElo: 36,
    rewardStones: 95,
    rewardExp: 115,
    leadSpecies: 'Chu Tước',
    squad: [
      { slotIndex: 0, name: 'Hỏa Kỳ Lân Thánh Thú', species: 'Kỳ Lân', hpMult: 1.24, atkMult: 1.1, defMult: 1.24, rarity: 'SSR' },
      { slotIndex: 1, name: 'Chu Tước Thánh Điểu', species: 'Chu Tước', hpMult: 1.42, atkMult: 1.25, defMult: 1.12, rarity: 'SSR', isBoss: true },
      { slotIndex: 2, name: 'Xích Giao Huyết Long', species: 'Xích Giao', hpMult: 1.06, atkMult: 1.16, defMult: 1.0, rarity: 'SR' },
      { slotIndex: 3, name: 'Tiểu Hỏa Hồ', species: 'Hỏa Hồ', hpMult: 0.94, atkMult: 1.18, defMult: 0.92, rarity: 'R' },
    ],
    assistMember: {
      name: 'Linh Lộc Tiên Thú',
      species: 'Linh Lộc',
      faction: 'NguThu',
      effectLabel: 'Hồi phục + Khiên nhẹ mỗi 2 lượt',
    },
  },
  {
    id: 'han-lap',
    ownerName: 'Hàn Lập (Hàn Thỏ Đế)',
    faction: 'NguThu',
    realm: 'Nguyên Anh Sơ Kỳ • Tứ Tượng Lôi Cực Trận',
    elo: 1760,
    rewardElo: 45,
    rewardStones: 120,
    rewardExp: 145,
    leadSpecies: 'Thanh Long',
    squad: [
      { slotIndex: 0, name: 'Băng Tinh Huyền Quy', species: 'Huyền Quy', hpMult: 1.32, atkMult: 0.95, defMult: 1.44, rarity: 'SR' },
      { slotIndex: 1, name: 'Thái Cổ Thanh Long', species: 'Thanh Long', hpMult: 1.54, atkMult: 1.32, defMult: 1.26, rarity: 'SSR', isBoss: true },
      { slotIndex: 2, name: 'Kim Sí Đại Bằng Vương', species: 'Đại Bằng', hpMult: 1.1, atkMult: 1.3, defMult: 1.02, rarity: 'SSR' },
      { slotIndex: 3, name: 'Cửu Vĩ Thiên Hồ', species: 'Thiên Hồ', hpMult: 1.02, atkMult: 1.26, defMult: 0.98, rarity: 'SSR' },
    ],
    assistMember: {
      name: 'Thái Huyền Ứng Long',
      species: 'Ứng Long',
      faction: 'NguThu',
      effectLabel: 'Cộng hưởng Trận Pháp Lôi Cực',
    },
  },
  {
    id: 'phuong-nguyen-ur',
    ownerName: 'Cổ Nguyệt Phương Nguyên (Chí Tôn)',
    faction: 'CoSu',
    realm: 'Lục Chuyển Cổ Tiên • Tứ Cổ UR Diệt Thế Trận',
    elo: 2050,
    rewardElo: 60,
    rewardStones: 170,
    rewardExp: 200,
    leadSpecies: 'Túc Mệnh Tiên Cổ',
    squad: [
      { slotIndex: 0, name: 'Vĩnh Hằng Luân Hồi Cổ', species: 'Vĩnh Hằng Luân Hồi Cổ', hpMult: 1.52, atkMult: 1.22, defMult: 1.4, rarity: 'UR' },
      { slotIndex: 1, name: 'Hỗn Độn Đế Hoàng Cổ', species: 'Hỗn Độn Đế Hoàng Cổ', hpMult: 1.68, atkMult: 1.45, defMult: 1.3, rarity: 'UR', isBoss: true },
      { slotIndex: 2, name: 'Túc Mệnh Tiên Cổ', species: 'Túc Mệnh Tiên Cổ', hpMult: 1.38, atkMult: 1.38, defMult: 1.22, rarity: 'UR' },
      { slotIndex: 3, name: 'Hồng Liên Huyết Lệ Cổ', species: 'Hồng Liên Huyết Lệ Cổ', hpMult: 1.25, atkMult: 1.32, defMult: 1.1, rarity: 'SSR' },
    ],
    assistMember: {
      name: 'Xuân Thu Thiền (Tàn Ảnh)',
      species: 'Xuân Thu Thiền (Tàn Ảnh)',
      faction: 'CoSu',
      effectLabel: 'Phụ Trận Thời Không Hồi Phục',
    },
  },
  {
    id: 'hoang-thien-de-ur',
    ownerName: 'Hoang Thiên Đế (Thái Cổ)',
    faction: 'NguThu',
    realm: 'Hóa Thần Đỉnh Phong • Tứ Thánh Thái Cổ UR',
    elo: 2250,
    rewardElo: 70,
    rewardStones: 200,
    rewardExp: 240,
    leadSpecies: 'Thái Cổ Tổ Long',
    squad: [
      { slotIndex: 0, name: 'Hỗn Độn Bạch Trạch', species: 'Bạch Trạch', hpMult: 1.62, atkMult: 1.22, defMult: 1.46, rarity: 'UR' },
      { slotIndex: 1, name: 'Thái Cổ Tổ Long', species: 'Tổ Long', hpMult: 1.78, atkMult: 1.48, defMult: 1.35, rarity: 'UR', isBoss: true },
      { slotIndex: 2, name: 'Bất Tử Phượng Hoàng', species: 'Phượng Hoàng', hpMult: 1.45, atkMult: 1.5, defMult: 1.18, rarity: 'UR' },
      { slotIndex: 3, name: 'Thái Cổ Thanh Long', species: 'Thanh Long', hpMult: 1.32, atkMult: 1.34, defMult: 1.2, rarity: 'SSR' },
    ],
    assistMember: {
      name: 'Hỏa Kỳ Lân Thánh Thú',
      species: 'Kỳ Lân',
      faction: 'NguThu',
      effectLabel: 'Hộ Mệnh Thụy Thú +Khiên Toàn Đội',
    },
  },
];

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PvPArena: React.FC<PvPArenaProps> = ({ profile, setProfile, addToast }) => {
  const [activeRival, setActiveRival] = useState<RivalPreset | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const isNguThu = profile.faction === 'NguThu';
  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';
  const skipTokensOwned = getOwnedBreakthroughItemCount(profile, ARENA_SKIP_ITEM_ID);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Đội hình 4 đơn vị ra sân + 1 Trận Vị Phụ Trợ của người chơi
  const onFieldNames = isNguThu
    ? profile.active_pets.slice(0, 4).map((p) => p.name || p.species)
    : profile.active_gus.slice(0, 4).map((g) => g.name);
  const assistName = isNguThu
    ? profile.assist_pet?.name || profile.assist_pet?.species
    : profile.assist_gu?.name;
  const playerUnitNames = assistName ? [...onFieldNames, assistName] : onFieldNames;
  const activeCombo = resolveTeamCombo(playerUnitNames, profile.faction);

  const getRivalMetrics = (rival: RivalPreset) => {
    const rivalWins = profile.arena_rival_wins?.[rival.id] || 0;
    const hpScale = 1.2 + rivalWins * 0.24;
    const atkScale = 1.18 + rivalWins * 0.2;
    const defScale = 1.15 + rivalWins * 0.16;
    const rewardScale = 1 + rivalWins * 0.16;
    const displayElo = rival.elo + rivalWins * 95;
    const cooldownUntil = profile.arena_rival_cooldowns?.[rival.id] || 0;
    const cooldownLeftMs = Math.max(0, cooldownUntil - nowMs);
    return {
      rivalWins,
      hpScale,
      atkScale,
      defScale,
      rewardScale,
      displayElo,
      cooldownLeftMs,
      baseHp: Math.round(220 * hpScale),
      baseAtk: Math.round(36 * atkScale),
      baseDef: Math.round(16 * defScale),
    };
  };

  const handleVictory = (rival: RivalPreset) => {
    const metrics = getRivalMetrics(rival);
    const scaledStones = Math.round(rival.rewardStones * metrics.rewardScale);
    const scaledExp = Math.round(rival.rewardExp * metrics.rewardScale);
    const todayKey = new Date().toISOString().slice(0, 10);
    const nextCd = Date.now() + ARENA_COOLDOWN_MS;
    confetti({ particleCount: 160, spread: 95, origin: { y: 0.5 } });

    setProfile((prev) => {
      const isSameDay = prev.daily_quests_date === todayKey;
      const prevRivalWins = prev.arena_rival_wins?.[rival.id] || 0;
      return {
        ...prev,
        elo_rating: prev.elo_rating + rival.rewardElo,
        win_count: prev.win_count + 1,
        tu_vi_exp: prev.tu_vi_exp + scaledExp,
        arena_rival_wins: {
          ...(prev.arena_rival_wins || {}),
          [rival.id]: prevRivalWins + 1,
        },
        arena_rival_cooldowns: {
          ...(prev.arena_rival_cooldowns || {}),
          [rival.id]: nextCd,
        },
        daily_quests_date: todayKey,
        daily_wins_today: (isSameDay ? prev.daily_wins_today || 0 : 0) + 1,
        daily_sessions_today: isSameDay ? prev.daily_sessions_today || 0 : 0,
        daily_quests_claimed: isSameDay ? prev.daily_quests_claimed || [] : [],
        inventory: {
          ...prev.inventory,
          linh_thach: prev.inventory.linh_thach + scaledStones,
          nguyen_thach: prev.inventory.nguyen_thach + scaledStones,
        },
      };
    });
    addToast(
      `🏆 Toàn thắng ${rival.ownerName}! +${rival.rewardElo} ELO, +${scaledStones} ${currencyLabel} & +${scaledExp} Tu Vi! ELO của riêng đối thủ này đã tăng +95 (các đối thủ khác giữ nguyên). Chờ 5p hoặc dùng Khiêu Chiến Lệnh để tái đấu.`
    );
    setActiveRival(null);
  };

  const handleDefeat = (rival: RivalPreset) => {
    const nextCd = Date.now() + ARENA_COOLDOWN_MS;
    setProfile((prev) => ({
      ...prev,
      elo_rating: Math.max(800, prev.elo_rating - 10),
      loss_count: prev.loss_count + 1,
      tu_vi_exp: prev.tu_vi_exp + 15,
      arena_rival_cooldowns: {
        ...(prev.arena_rival_cooldowns || {}),
        [rival.id]: nextCd,
      },
    }));
    addToast(
      `💀 Thất bại trước ${rival.ownerName} (-10 ELO, +15 Tu Vi thực chiến). Chờ 5p hoặc dùng Khiêu Chiến Lệnh để tái đấu!`
    );
    setActiveRival(null);
  };

  const handleChallengeRival = (rival: RivalPreset, useSkipToken: boolean) => {
    const m = getRivalMetrics(rival);
    if (m.cooldownLeftMs > 0) {
      if (!useSkipToken) {
        addToast(`⏳ ${rival.ownerName} đang hồi sức (${formatCountdown(m.cooldownLeftMs)}). Dùng Khiêu Chiến Lệnh để đánh ngay!`);
        return;
      }
      if (skipTokensOwned <= 0) {
        addToast('⚠️ Không có Khiêu Chiến Lệnh! Hoàn thành 25p Bế Quan hoặc mua tại Túi Đồ.');
        return;
      }
      setProfile((prev) => {
        const next = modifyBreakthroughItem({ ...prev }, ARENA_SKIP_ITEM_ID, -1);
        return {
          ...next,
          arena_rival_cooldowns: {
            ...(next.arena_rival_cooldowns || {}),
            [rival.id]: 0,
          },
        };
      });
      addToast(`⚔️ Đã dùng 1 Khiêu Chiến Lệnh bỏ qua thời gian chờ với ${rival.ownerName}!`);
    }
    setActiveRival(rival);
  };

  if (activeRival) {
    const m = getRivalMetrics(activeRival);
    const customEnemies: CustomEnemySpec[] = activeRival.squad.map((u) => ({
      slotIndex: u.slotIndex,
      name: u.name,
      subtitle: `${activeRival.ownerName} • ${activeRival.realm}`,
      unitSpecies: u.species,
      faction: activeRival.faction,
      maxHp: Math.round(m.baseHp * u.hpMult),
      atk: Math.round(m.baseAtk * u.atkMult),
      def: Math.round(m.baseDef * u.defMult),
      rarity: u.rarity,
      isBoss: u.isBoss,
    }));

    const lead = activeRival.squad.find((s) => s.isBoss) || activeRival.squad[0];
    const rivalAsBoss: StoryBoss = {
      stageNumber: 3,
      bossName: activeRival.ownerName,
      bossRealm: activeRival.realm,
      unitName: lead.species,
      faction: activeRival.faction,
      recommendedCp: m.displayElo,
      maxHp: Math.round(m.baseHp * lead.hpMult),
      atk: Math.round(m.baseAtk * lead.atkMult),
      def: Math.round(m.baseDef * lead.defMult),
      skillName: 'Lôi Đài Tuyệt Kỹ',
      ultimateName: 'Lôi Đài Tuyệt Sát',
      taunt: 'Hãy xuất toàn bộ đội hình ra luận đạo!',
    };

    return (
      <TopDownBossArena
        profile={profile}
        boss={rivalAsBoss}
        customEnemies={customEnemies}
        customEnemyAssist={activeRival.assistMember || null}
        arenaBadge={`LÔI ĐÀI CẤP ${m.rivalWins + 1} • VS ${activeRival.ownerName.toUpperCase()}`}
        victoryTitle={`🏆 LUẬN ĐẠO TOÀN THẮNG!`}
        victorySubtitle={`+${activeRival.rewardElo} ELO • +${Math.round(activeRival.rewardStones * m.rewardScale)} ${currencyLabel} • Chỉ ${activeRival.ownerName} tăng ELO!`}
        onConsumeAutoBattle={() => {
          const tk = new Date().toISOString().slice(0, 10);
          if (getTodayAutoBattleCharges(profile, tk) <= 0) {
            addToast('⚠️ Đã hết lượt AI Tự Đánh hôm nay! Hãy tự đánh tay hoặc học 25p nhận +2 lượt!');
            return false;
          }
          setProfile((prev) => consumeAutoBattleCharge(prev, tk) || prev);
          return true;
        }}
        onVictory={() => handleVictory(activeRival)}
        onDefeat={() => handleDefeat(activeRival)}
        onExit={() => setActiveRival(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Lôi Đài & Đội hình xuất chiến 3-4 + Phụ Trận */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-[#091412] via-[#140c12] to-[#091412] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-black text-amber-100">
              Vạn Thú Lôi Đài • Luận Đạo 3–4 Đơn Vị + Phụ Trận
            </h2>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Thắng đối thủ nào chỉ tăng ELO riêng đối thủ đó. Sau mỗi trận chờ <strong className="text-amber-300">5 phút</strong> (hoặc dùng <strong className="text-rose-300">Khiêu Chiến Lệnh</strong> để bỏ qua).
          </p>
          {activeCombo && (
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-400/45 text-[11px] text-amber-200 font-bold">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              Hợp Kích sẵn sàng: {activeCombo.name}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          <div className="px-3 py-2 rounded-xl bg-black/60 border border-rose-500/40 text-center" title="Kiếm thêm từ Pomodoro 25p hoặc mua trong Túi Đồ">
            <div className="text-[10px] text-slate-400">Khiêu Chiến Lệnh</div>
            <div className="font-mono text-sm font-black text-rose-300">⚔️ x{skipTokensOwned}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-black/60 border border-amber-500/35 text-center">
            <div className="text-[10px] text-slate-400">Điểm ELO</div>
            <div className="font-mono text-sm font-black text-amber-300">{profile.elo_rating}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-black/60 border border-emerald-500/35 text-center">
            <div className="text-[10px] text-slate-400">Thắng / Thua</div>
            <div className="font-mono text-sm font-black text-emerald-300">
              {profile.win_count}W / <span className="text-rose-400">{profile.loss_count}L</span>
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách Đạo Hữu Khiêu Chiến trên Lôi Đài */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {RIVAL_PRESETS.map((rival) => {
          const leadArt =
            rival.faction === 'NguThu'
              ? getPetArt(rival.leadSpecies)
              : getGuArt(rival.leadSpecies);
          const m = getRivalMetrics(rival);
          const onCooldown = m.cooldownLeftMs > 0;

          return (
            <div
              key={rival.id}
              className="rounded-2xl border border-amber-500/25 bg-[#081210]/90 hover:border-amber-400/60 p-4 flex flex-col justify-between gap-3 transition shadow-lg"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-rose-500/60 bg-black shrink-0 shadow-lg">
                  <img
                    src={leadArt.src}
                    alt={rival.ownerName}
                    className="w-full h-full object-cover"
                    style={{ filter: leadArt.filter }}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-white truncate">{rival.ownerName}</h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold shrink-0">
                      ELO {m.displayElo}{m.rivalWins > 0 ? ` (+${m.rivalWins})` : ''}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {rival.faction === 'NguThu' ? '✨ Tu Sĩ' : '🦗 Cổ Sư'} • {rival.realm}
                  </p>

                  {/* Đội hình 3-4 đơn vị + Phụ Trận của đối thủ */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {rival.squad.map((unit) => (
                      <span
                        key={unit.name}
                        className={`text-[10px] px-2 py-0.5 rounded-md border ${
                          unit.isBoss
                            ? 'bg-rose-950/60 border-rose-500/45 text-rose-200 font-bold'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                        }`}
                      >
                        {unit.isBoss ? '👑 ' : ''}
                        {unit.name}
                      </span>
                    ))}
                    {rival.assistMember && (
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-md border border-amber-500/45 bg-amber-950/40 text-amber-200"
                        title={rival.assistMember.effectLabel}
                      >
                        ✨ Phụ Trận: {rival.assistMember.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-mono text-emerald-300 flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300" /> +{rival.rewardElo} ELO
                  </span>
                  <span>+{Math.round(rival.rewardStones * m.rewardScale)} Thạch</span>
                  <span className="text-cyan-300">+{Math.round(rival.rewardExp * m.rewardScale)} Tu Vi</span>
                </div>

                {onCooldown ? (
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-[11px] font-mono text-amber-300 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {formatCountdown(m.cooldownLeftMs)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleChallengeRival(rival, true)}
                      disabled={skipTokensOwned <= 0}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 disabled:opacity-40 hover:brightness-110 text-white font-black text-[11px] flex items-center gap-1 transition"
                      title="Dùng 1 Khiêu Chiến Lệnh bỏ qua thời gian chờ 5 phút"
                    >
                      <Zap className="w-3.5 h-3.5" /> Skip (1 Lệnh)
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleChallengeRival(rival, false)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center gap-1.5 transition shadow-md"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    Khiêu Chiến
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Ghi chú nhanh về đội hình */}
      <div className="rounded-xl border border-slate-800 bg-black/40 px-4 py-2.5 text-[11px] text-slate-400 flex items-center gap-2">
        <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
        <span>
          Mẹo: Đưa 4 đơn vị + 1 Phụ Trận ra sân để kích hoạt đa dạng <strong>Sát Chiêu Hợp Kích</strong>; làm Pomodoro 25p hoặc ghé <strong>Túi Đồ</strong> để tích thêm <strong>Khiêu Chiến Lệnh</strong>!
        </span>
      </div>
    </div>
  );
};
