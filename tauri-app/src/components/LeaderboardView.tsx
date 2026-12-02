import React, { useState } from 'react';
import { LeaderboardEntry, PlayerProfile } from '../types';
import { Trophy, Crown, UserPlus, UserCheck, Swords, Users } from 'lucide-react';
import { TopDownBossArena, CustomEnemySpec } from './TopDownBossArena';
import { StoryBoss } from '../data/storyEngine';
import { getTodayAutoBattleCharges, consumeAutoBattleCharge } from '../data/realmSystem';
import confetti from 'canvas-confetti';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  currentUsername: string;
  currentServer: string;
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  currentUsername,
  currentServer,
  profile,
  setProfile,
  addToast,
}) => {
  const [subTab, setSubTab] = useState<'ranking' | 'friends'>('ranking');
  const [duelTarget, setDuelTarget] = useState<LeaderboardEntry | null>(null);

  const friends = profile.friends || [];
  const isNguThu = profile.faction === 'NguThu';
  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';

  const handleToggleFriend = (entry: LeaderboardEntry) => {
    const key = entry.username;
    const exists = friends.includes(key);
    setProfile((prev) => {
      const cur = prev.friends || [];
      const next = exists ? cur.filter((f) => f !== key) : [...cur, key];
      return { ...prev, friends: next };
    });
    if (exists) {
      addToast(`👋 Đã hủy kết bạn với đạo hữu [${entry.username}].`);
    } else {
      addToast(`🤝 Đã kết giao đạo hữu với [${entry.username}] tại ${currentServer}!`);
    }
  };

  // Xây đội hình thực tế của đối thủ cùng server để Tỉ Thí Ranking!
  const buildEnemySpecsFromEntry = (entry: LeaderboardEntry): CustomEnemySpec[] => {
    const snap = entry.profile_snapshot;
    if (snap) {
      if (snap.faction === 'NguThu' && snap.active_pets?.length > 0) {
        return snap.active_pets.slice(0, 4).map((p, idx) => ({
          slotIndex: idx,
          name: p.name || p.species,
          subtitle: `${entry.username} • Lv.${p.level}`,
          unitSpecies: p.species || p.name,
          faction: 'NguThu',
          maxHp: Math.max(180, p.hp * 2),
          atk: Math.max(28, p.atk),
          def: Math.max(12, p.def),
          isBoss: idx === 1 || snap.active_pets.length === 1,
        }));
      }
      if (snap.faction === 'CoSu' && snap.active_gus?.length > 0) {
        return snap.active_gus.slice(0, 4).map((g, idx) => ({
          slotIndex: idx,
          name: g.name,
          subtitle: `${entry.username} • Chuyển ${g.chuyen}`,
          unitSpecies: g.name,
          faction: 'CoSu',
          maxHp: Math.max(190, 140 + g.hp_bonus * 2),
          atk: Math.max(30, 16 + g.atk_bonus),
          def: Math.max(12, 8 + g.def_bonus),
          isBoss: idx === 1 || snap.active_gus.length === 1,
        }));
      }
    }

    // Fallback tỉ lệ theo Chiến Lực của đối thủ (NPC hoặc tài khoản chưa có snapshot)
    const cpFactor = Math.max(0.85, Math.min(3.5, entry.combat_power / 1600));
    const baseHp = Math.round(240 * cpFactor);
    const baseAtk = Math.round(42 * cpFactor);
    const baseDef = Math.round(18 * cpFactor);
    const isEnemyNguThu = entry.faction === 'NguThu';

    return [
      {
        slotIndex: 0,
        name: isEnemyNguThu ? 'Băng Tinh Huyền Quy' : 'Thiết Bì Cổ',
        subtitle: `${entry.username} • Tiền Phong`,
        unitSpecies: isEnemyNguThu ? 'Huyền Quy' : 'Thiết Bì Cổ',
        faction: entry.faction,
        maxHp: Math.round(baseHp * 0.95),
        atk: Math.round(baseAtk * 0.8),
        def: Math.round(baseDef * 1.15),
      },
      {
        slotIndex: 1,
        name: isEnemyNguThu ? 'Thái Cổ Thanh Long' : 'Nguyệt Mang Cổ',
        subtitle: `${entry.username} • ${entry.realm_name}`,
        unitSpecies: isEnemyNguThu ? 'Thanh Long' : 'Nguyệt Mang Cổ',
        faction: entry.faction,
        maxHp: Math.round(baseHp * 1.2),
        atk: Math.round(baseAtk * 1.1),
        def: Math.round(baseDef * 1.0),
        isBoss: true,
      },
      {
        slotIndex: 2,
        name: isEnemyNguThu ? 'Tiểu Hỏa Hồ' : 'Ám Ảnh Độn Cổ',
        subtitle: `${entry.username} • Hậu Vệ`,
        unitSpecies: isEnemyNguThu ? 'Hỏa Hồ' : 'Ám Ảnh Độn Cổ',
        faction: entry.faction,
        maxHp: Math.round(baseHp * 0.85),
        atk: Math.round(baseAtk * 1.05),
        def: Math.round(baseDef * 0.85),
      },
    ];
  };

  if (duelTarget) {
    const customEnemies = buildEnemySpecsFromEntry(duelTarget);
    const lead = customEnemies.find((e) => e.isBoss) || customEnemies[0];
    const targetAsBoss: StoryBoss = {
      stageNumber: 3,
      bossName: duelTarget.username,
      bossRealm: duelTarget.realm_name,
      unitName: lead.unitSpecies,
      faction: duelTarget.faction,
      recommendedCp: duelTarget.combat_power,
      maxHp: lead.maxHp,
      atk: lead.atk,
      def: lead.def,
      skillName: 'Ranking Tuyệt Kỹ',
      ultimateName: 'Ranking Tuyệt Sát',
      taunt: `Cùng ở ${currentServer}, hãy xem ai xứng đứng đầu Bảng Phong Thần!`,
    };

    const rewardElo = duelTarget.elo_rating >= profile.elo_rating ? 28 : 20;
    const rewardStones = 65;
    const rewardExp = 80;

    return (
      <TopDownBossArena
        profile={profile}
        boss={targetAsBoss}
        customEnemies={customEnemies}
        arenaBadge={`TỈ THÍ RANKING • ${currentServer.toUpperCase()} • VS ${duelTarget.username.toUpperCase()}`}
        victoryTitle="🏆 TỈ THÍ RANKING TOÀN THẮNG!"
        victorySubtitle={`+${rewardElo} ELO Ranking • +${rewardStones} ${currencyLabel} • +${rewardExp} Tu Vi!`}
        onConsumeAutoBattle={() => {
          const tk = new Date().toISOString().slice(0, 10);
          if (getTodayAutoBattleCharges(profile, tk) <= 0) {
            addToast('⚠️ Đã hết lượt AI Tự Đánh hôm nay! Hãy tự đánh tay hoặc học 25p nhận +2 lượt!');
            return false;
          }
          setProfile((prev) => consumeAutoBattleCharge(prev, tk) || prev);
          return true;
        }}
        onVictory={() => {
          const todayKey = new Date().toISOString().slice(0, 10);
          confetti({ particleCount: 160, spread: 95, origin: { y: 0.5 } });
          setProfile((prev) => {
            const isSameDay = prev.daily_quests_date === todayKey;
            return {
              ...prev,
              elo_rating: prev.elo_rating + rewardElo,
              win_count: prev.win_count + 1,
              tu_vi_exp: prev.tu_vi_exp + rewardExp,
              daily_quests_date: todayKey,
              daily_wins_today: (isSameDay ? prev.daily_wins_today || 0 : 0) + 1,
              daily_sessions_today: isSameDay ? prev.daily_sessions_today || 0 : 0,
              daily_quests_claimed: isSameDay ? prev.daily_quests_claimed || [] : [],
              inventory: {
                ...prev.inventory,
                linh_thach: prev.inventory.linh_thach + rewardStones,
                nguyen_thach: prev.inventory.nguyen_thach + rewardStones,
              },
            };
          });
          addToast(
            `🏆 Đánh bại đạo hữu [${duelTarget.username}] tại ${currentServer}! +${rewardElo} ELO, +${rewardStones} ${currencyLabel}!`
          );
          setDuelTarget(null);
        }}
        onDefeat={() => {
          setProfile((prev) => ({
            ...prev,
            elo_rating: Math.max(800, prev.elo_rating - 12),
            loss_count: prev.loss_count + 1,
            tu_vi_exp: prev.tu_vi_exp + 20,
          }));
          addToast(`💀 Thất bại trước [${duelTarget.username}] (-12 ELO, +20 Tu Vi kinh nghiệm).`);
          setDuelTarget(null);
        }}
        onExit={() => setDuelTarget(null)}
      />
    );
  }

  const displayedEntries =
    subTab === 'friends'
      ? entries.filter((e) => friends.includes(e.username))
      : entries;

  return (
    <div className="space-y-4">
      {/* Header & Server Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 flex-wrap">
            🏆 Bảng Phong Thần
            <span className="text-xs text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-lg border border-amber-500/45 font-bold">
              🌐 {currentServer}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Mỗi Server là một thế giới độc lập. Người chơi cùng <strong>{currentServer}</strong> có thể <strong>Kết Bạn</strong> &amp; <strong>Tỉ Thí Ranking</strong> trực tiếp!
          </p>
        </div>

        {/* Sub-tabs Ranking / Đạo Hữu */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('ranking')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
              subTab === 'ranking'
                ? 'xianxia-tab-active'
                : 'border-slate-800 bg-black/50 text-slate-400 hover:text-amber-100'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            Xếp Hạng ({entries.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('friends')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
              subTab === 'friends'
                ? 'xianxia-tab-active'
                : 'border-slate-800 bg-black/50 text-slate-400 hover:text-amber-100'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Đạo Hữu ({friends.length})
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-800 bg-[#091513] overflow-x-auto">
        {displayedEntries.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Chưa có Đạo Hữu nào trong danh sách bạn bè tại <strong>{currentServer}</strong>. Hãy bấm nút <strong>Kết Bạn</strong> ở tab Xếp Hạng để giao lưu và tỉ thí!
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-black/40 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">Hạng</th>
                <th className="py-3 px-3">Đạo Hiệu</th>
                <th className="py-3 px-3">Đạo Lộ</th>
                <th className="py-3 px-3">Cảnh Giới</th>
                <th className="py-3 px-3 text-right">Chiến Lực 🗡️</th>
                <th className="py-3 px-3 text-right">ELO 🏆</th>
                <th className="py-3 px-3 text-center">W/L</th>
                <th className="py-3 px-3 text-right">Tương Tác Cùng Server</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {displayedEntries.map((item) => {
                const isMe = item.username.toLowerCase() === currentUsername.toLowerCase();
                const isFriend = friends.includes(item.username);
                return (
                  <tr
                    key={item.player_id}
                    className={`transition hover:bg-slate-800/30 ${
                      isMe ? 'bg-cyan-950/20 font-semibold' : ''
                    }`}
                  >
                    <td className="py-3 px-3">
                      {item.rank === 1 && (
                        <span className="flex items-center gap-1 text-yellow-400 font-bold">
                          <Crown className="w-4 h-4 fill-yellow-400" /> #1
                        </span>
                      )}
                      {item.rank === 2 && (
                        <span className="flex items-center gap-1 text-slate-300 font-bold">
                          <Trophy className="w-4 h-4 text-slate-300" /> #2
                        </span>
                      )}
                      {item.rank === 3 && (
                        <span className="flex items-center gap-1 text-amber-500 font-bold">
                          <Trophy className="w-4 h-4 text-amber-500" /> #3
                        </span>
                      )}
                      {item.rank > 3 && (
                        <span className="text-slate-400 font-mono">#{item.rank}</span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className={isMe ? 'text-cyan-300' : 'text-slate-200 font-semibold'}>
                          {item.username} {isMe && '(Bạn)'}
                        </span>
                        {isFriend && !isMe && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-bold">
                            Đạo Hữu
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded border font-medium ${
                          item.faction === 'NguThu'
                            ? 'text-cyan-300 bg-cyan-950/80 border-cyan-800'
                            : 'text-rose-300 bg-rose-950/80 border-rose-800'
                        }`}
                      >
                        {item.faction === 'NguThu' ? '✨ Tu Sĩ' : '🦗 Cổ Sư'}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-slate-300 font-medium">
                      {item.realm_name}
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold text-yellow-400">
                      {item.combat_power.toLocaleString()}
                    </td>

                    <td className="py-3 px-3 text-right font-mono text-cyan-300">
                      {item.elo_rating}
                    </td>

                    <td className="py-3 px-3 text-center text-slate-400 font-mono">
                      {item.win_loss[0]}/{item.win_loss[1]}
                    </td>

                    <td className="py-3 px-3 text-right">
                      {isMe ? (
                        <span className="text-[10px] text-cyan-400/80 font-mono">Bản thân</span>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleFriend(item)}
                            className={`px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 transition ${
                              isFriend
                                ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-300 hover:bg-rose-950/50 hover:text-rose-300'
                                : 'border-cyan-500/40 bg-cyan-950/40 text-cyan-200 hover:bg-cyan-900/60'
                            }`}
                            title={isFriend ? 'Hủy kết bạn' : 'Kết bạn Đạo Hữu'}
                          >
                            {isFriend ? (
                              <>
                                <UserCheck className="w-3 h-3" /> Đạo Hữu
                              </>
                            ) : (
                              <>
                                <UserPlus className="w-3 h-3" /> Kết Bạn
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDuelTarget(item)}
                            className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-rose-600/85 to-amber-500/85 hover:brightness-110 text-slate-950 text-[10px] font-black inline-flex items-center gap-1 shadow transition"
                            title="Tỉ thí Ranking trực tiếp với đội hình người chơi này!"
                          >
                            <Swords className="w-3 h-3" /> Tỉ Thí
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
