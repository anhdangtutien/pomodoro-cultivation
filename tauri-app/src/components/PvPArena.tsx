import React, { useState } from 'react';
import { PlayerProfile, Faction } from '../types';
import { getPetArt, getGuArt } from '../utils/petAssets';
import { TopDownBossArena, CustomEnemySpec } from './TopDownBossArena';
import { StoryBoss } from '../data/storyEngine';
import { resolveTeamCombo } from '../data/combatSkills';
import { getTodayAutoBattleCharges, consumeAutoBattleCharge } from '../data/realmSystem';
import { Swords, Trophy, Flame, Shield, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PvPArenaProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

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
    isBoss?: boolean;
  }>;
}

const RIVAL_PRESETS: RivalPreset[] = [
  {
    id: 'phuong-chinh',
    ownerName: 'Cổ Nguyệt Phương Chính',
    faction: 'CoSu',
    realm: 'Nhị Chuyển Đỉnh Phong • Song Cổ Nguyệt Ảnh',
    elo: 1120,
    rewardElo: 22,
    rewardStones: 55,
    rewardExp: 65,
    leadSpecies: 'Nguyệt Mang Cổ',
    squad: [
      { slotIndex: 0, name: 'Thiết Bì Cổ', species: 'Thiết Bì Cổ', hpMult: 0.92, atkMult: 0.82, defMult: 1.15 },
      { slotIndex: 1, name: 'Nguyệt Mang Cổ', species: 'Nguyệt Mang Cổ', hpMult: 1.2, atkMult: 1.12, defMult: 1.0, isBoss: true },
      { slotIndex: 2, name: 'Ám Ảnh Độn Cổ', species: 'Ám Ảnh Độn Cổ', hpMult: 0.85, atkMult: 1.1, defMult: 0.9 },
    ],
  },
  {
    id: 'bach-ngung-bang',
    ownerName: 'Bạch Ngưng Băng',
    faction: 'CoSu',
    realm: 'Tam Chuyển Đỉnh Phong • Tam Cổ Thời Không Băng Nguyệt',
    elo: 1340,
    rewardElo: 30,
    rewardStones: 75,
    rewardExp: 90,
    leadSpecies: 'Băng Phách Tiên Cốt Cổ',
    squad: [
      { slotIndex: 0, name: 'Băng Phách Tiên Cốt Cổ', species: 'Băng Phách Tiên Cốt Cổ', hpMult: 1.32, atkMult: 1.15, defMult: 1.32, isBoss: true },
      { slotIndex: 1, name: 'Nguyệt Mang Cổ', species: 'Nguyệt Mang Cổ', hpMult: 1.05, atkMult: 1.22, defMult: 1.0 },
      { slotIndex: 2, name: 'Xuân Thu Thiền (Tàn Ảnh)', species: 'Xuân Thu Thiền (Tàn Ảnh)', hpMult: 1.1, atkMult: 1.18, defMult: 1.08 },
    ],
  },
  {
    id: 'tieu-viem',
    ownerName: 'Tiêu Viêm (Viêm Đế)',
    faction: 'NguThu',
    realm: 'Kim Đan Trung Kỳ • Hỏa Diễm Phần Thiên Trận',
    elo: 1520,
    rewardElo: 36,
    rewardStones: 95,
    rewardExp: 115,
    leadSpecies: 'Chu Tước',
    squad: [
      { slotIndex: 0, name: 'Hỏa Kỳ Lân Thánh Thú', species: 'Kỳ Lân', hpMult: 1.25, atkMult: 1.12, defMult: 1.25 },
      { slotIndex: 1, name: 'Chu Tước Thánh Điểu', species: 'Chu Tước', hpMult: 1.45, atkMult: 1.28, defMult: 1.12, isBoss: true },
      { slotIndex: 2, name: 'Xích Giao Huyết Long', species: 'Xích Giao', hpMult: 1.08, atkMult: 1.18, defMult: 1.02 },
    ],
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
      { slotIndex: 0, name: 'Băng Tinh Huyền Quy', species: 'Huyền Quy', hpMult: 1.35, atkMult: 0.95, defMult: 1.48 },
      { slotIndex: 1, name: 'Thái Cổ Thanh Long', species: 'Thanh Long', hpMult: 1.58, atkMult: 1.35, defMult: 1.28, isBoss: true },
      { slotIndex: 2, name: 'Kim Sí Đại Bằng Vương', species: 'Đại Bằng', hpMult: 1.12, atkMult: 1.34, defMult: 1.02 },
    ],
  },
  {
    id: 'phuong-nguyen-ur',
    ownerName: 'Cổ Nguyệt Phương Nguyên (Chí Tôn)',
    faction: 'CoSu',
    realm: 'Lục Chuyển Cổ Tiên • Tam Cổ UR Diệt Thế Trận',
    elo: 2050,
    rewardElo: 60,
    rewardStones: 170,
    rewardExp: 200,
    leadSpecies: 'Túc Mệnh Tiên Cổ',
    squad: [
      { slotIndex: 0, name: 'Vĩnh Hằng Luân Hồi Cổ', species: 'Vĩnh Hằng Luân Hồi Cổ', hpMult: 1.55, atkMult: 1.25, defMult: 1.42 },
      { slotIndex: 1, name: 'Hỗn Độn Đế Hoàng Cổ', species: 'Hỗn Độn Đế Hoàng Cổ', hpMult: 1.72, atkMult: 1.48, defMult: 1.32, isBoss: true },
      { slotIndex: 2, name: 'Túc Mệnh Tiên Cổ', species: 'Túc Mệnh Tiên Cổ', hpMult: 1.42, atkMult: 1.42, defMult: 1.25 },
    ],
  },
  {
    id: 'hoang-thien-de-ur',
    ownerName: 'Hoang Thiên Đế (Thái Cổ)',
    faction: 'NguThu',
    realm: 'Hóa Thần Đỉnh Phong • Tam Đại Thần Thú UR',
    elo: 2250,
    rewardElo: 70,
    rewardStones: 200,
    rewardExp: 240,
    leadSpecies: 'Thái Cổ Tổ Long',
    squad: [
      { slotIndex: 0, name: 'Hỗn Độn Bạch Trạch', species: 'Bạch Trạch', hpMult: 1.65, atkMult: 1.24, defMult: 1.5 },
      { slotIndex: 1, name: 'Thái Cổ Tổ Long', species: 'Tổ Long', hpMult: 1.82, atkMult: 1.52, defMult: 1.38, isBoss: true },
      { slotIndex: 2, name: 'Bất Tử Phượng Hoàng', species: 'Phượng Hoàng', hpMult: 1.48, atkMult: 1.55, defMult: 1.2 },
    ],
  },
];

export const PvPArena: React.FC<PvPArenaProps> = ({ profile, setProfile, addToast }) => {
  const [activeRival, setActiveRival] = useState<RivalPreset | null>(null);
  const isNguThu = profile.faction === 'NguThu';
  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';

  // Đội hình 4 đơn vị ra sân + 1 Trận Vị Phụ Trợ của người chơi
  const onFieldNames = isNguThu
    ? profile.active_pets.slice(0, 4).map((p) => p.name || p.species)
    : profile.active_gus.slice(0, 4).map((g) => g.name);
  const assistName = isNguThu
    ? profile.assist_pet?.name || profile.assist_pet?.species
    : profile.assist_gu?.name;
  const playerUnitNames = assistName ? [...onFieldNames, assistName] : onFieldNames;
  const activeCombo = resolveTeamCombo(playerUnitNames, profile.faction);

  // Độ khó Lôi Đài tăng mạnh & thử thách hơn sau mỗi lần khiêu chiến thành công
  const challengeTier = profile.win_count;
  const hpScale = 1.25 + challengeTier * 0.26;
  const atkScale = 1.22 + challengeTier * 0.22;
  const defScale = 1.18 + challengeTier * 0.18;
  const rewardScale = 1 + challengeTier * 0.16;

  // Chỉ số nền đối thủ tăng dần theo số trận thắng Lôi Đài
  const baseHp = Math.round(230 * hpScale);
  const baseAtk = Math.round(38 * atkScale);
  const baseDef = Math.round(16 * defScale);

  const handleVictory = (rival: RivalPreset) => {
    const scaledStones = Math.round(rival.rewardStones * rewardScale);
    const scaledExp = Math.round(rival.rewardExp * rewardScale);
    const todayKey = new Date().toISOString().slice(0, 10);
    confetti({ particleCount: 160, spread: 95, origin: { y: 0.5 } });
    setProfile((prev) => {
      const isSameDay = prev.daily_quests_date === todayKey;
      return {
        ...prev,
        elo_rating: prev.elo_rating + rival.rewardElo,
        win_count: prev.win_count + 1,
        tu_vi_exp: prev.tu_vi_exp + scaledExp,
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
      `🏆 Toàn thắng ${rival.ownerName}! +${rival.rewardElo} ELO, +${scaledStones} ${currencyLabel} & +${scaledExp} Tu Vi! Sức mạnh đối thủ Lôi Đài đã tăng lên Cấp ${challengeTier + 2}!`
    );
    setActiveRival(null);
  };

  const handleDefeat = (rival: RivalPreset) => {
    setProfile((prev) => ({
      ...prev,
      elo_rating: Math.max(800, prev.elo_rating - 10),
      loss_count: prev.loss_count + 1,
      tu_vi_exp: prev.tu_vi_exp + 15,
    }));
    addToast(
      `💀 Thất bại trước ${rival.ownerName} (-10 ELO, +15 Tu Vi kinh nghiệm thực chiến). Hãy Bế Quan tăng chiến lực!`
    );
    setActiveRival(null);
  };

  if (activeRival) {
    const customEnemies: CustomEnemySpec[] = activeRival.squad.map((m) => ({
      slotIndex: m.slotIndex,
      name: m.name,
      subtitle: `${activeRival.ownerName} • ${activeRival.realm}`,
      unitSpecies: m.species,
      faction: activeRival.faction,
      maxHp: Math.round(baseHp * m.hpMult),
      atk: Math.round(baseAtk * m.atkMult),
      def: Math.round(baseDef * m.defMult),
      isBoss: m.isBoss,
    }));

    const lead = activeRival.squad.find((s) => s.isBoss) || activeRival.squad[0];
    const rivalAsBoss: StoryBoss = {
      stageNumber: 3,
      bossName: activeRival.ownerName,
      bossRealm: activeRival.realm,
      unitName: lead.species,
      faction: activeRival.faction,
      recommendedCp: activeRival.elo,
      maxHp: Math.round(baseHp * lead.hpMult),
      atk: Math.round(baseAtk * lead.atkMult),
      def: Math.round(baseDef * lead.defMult),
      skillName: 'Lôi Đài Tuyệt Kỹ',
      ultimateName: 'Lôi Đài Tuyệt Sát',
      taunt: 'Hãy xuất toàn bộ đội hình ra luận đạo!',
    };

    return (
      <TopDownBossArena
        profile={profile}
        boss={rivalAsBoss}
        customEnemies={customEnemies}
        arenaBadge={`LÔI ĐÀI CẤP ${challengeTier + 1} • VS ${activeRival.ownerName.toUpperCase()}`}
        victoryTitle={`🏆 LUẬN ĐẠO TOÀN THẮNG!`}
        victorySubtitle={`+${activeRival.rewardElo} ELO • +${Math.round(activeRival.rewardStones * rewardScale)} ${currencyLabel} • Lần sau đối thủ sẽ mạnh hơn!`}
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
      {/* Header Lôi Đài & Đội hình xuất chiến 3v3 */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-[#091412] via-[#140c12] to-[#091412] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-black text-amber-100">
              Vạn Thú Lôi Đài • Luận Đạo Top-Down 3/4 (3v3)
            </h2>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-600/30 border border-rose-400/50 text-rose-200">
              Độ Khó Cấp {challengeTier + 1} (x{hpScale.toFixed(2)} HP • x{atkScale.toFixed(2)} ATK)
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Đưa tối đa <strong className="text-cyan-300">3 {isNguThu ? 'Linh Thú' : 'Cổ Trùng'}</strong> ra sân đấu 3/4, kích hoạt Đại Chiêu & Sát Chiêu Hợp Kích để đoạt ELO!
          </p>
          {activeCombo && (
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-400/45 text-[11px] text-amber-200 font-bold">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              Sẵn sàng kích hoạt: {activeCombo.name}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-black/60 border border-amber-500/35 text-center">
            <div className="text-[10px] text-slate-400">Điểm ELO</div>
            <div className="font-mono text-base font-black text-amber-300">{profile.elo_rating}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-black/60 border border-emerald-500/35 text-center">
            <div className="text-[10px] text-slate-400">Thắng / Thua</div>
            <div className="font-mono text-base font-black text-emerald-300">
              {profile.win_count}W / <span className="text-rose-400">{profile.loss_count}L</span>
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách 4 Đạo Hữu Khiêu Chiến trên Lôi Đài */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {RIVAL_PRESETS.map((rival) => {
          const leadArt =
            rival.faction === 'NguThu'
              ? getPetArt(rival.leadSpecies)
              : getGuArt(rival.leadSpecies);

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
                      ELO {rival.elo + challengeTier * 85}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {rival.faction === 'NguThu' ? '✨ Tu Sĩ' : '🦗 Cổ Sư'} • {rival.realm}
                  </p>

                  {/* Đội hình 2-3 đơn vị của đối thủ */}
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
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <div className="text-[11px] font-mono text-emerald-300 flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300" /> +{rival.rewardElo} ELO
                  </span>
                  <span>+{Math.round(rival.rewardStones * rewardScale)} Thạch</span>
                  <span className="text-cyan-300">+{Math.round(rival.rewardExp * rewardScale)} Tu Vi</span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveRival(rival)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center gap-1.5 transition shadow-md"
                >
                  <Swords className="w-3.5 h-3.5" />
                  Khiêu Chiến
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ghi chú nhanh về đội hình */}
      <div className="rounded-xl border border-slate-800 bg-black/40 px-4 py-2.5 text-[11px] text-slate-400 flex items-center gap-2">
        <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
        <span>
          Mẹo: Quay thêm {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} tại <strong>Tụ Bảo Bồn</strong> để đủ đội hình 3 đơn vị ra sân và mở khóa <strong>Sát Chiêu Hợp Kích</strong>!
        </span>
      </div>
    </div>
  );
};
