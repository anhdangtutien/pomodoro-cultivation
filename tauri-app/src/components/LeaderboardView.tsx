import React from 'react';
import { LeaderboardEntry } from '../types';
import { Trophy, Crown } from 'lucide-react';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  currentUsername: string;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ entries, currentUsername }) => {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            🏆 Bảng Phong Thần <span className="text-xs text-yellow-400 bg-yellow-950/80 px-2 py-0.5 rounded border border-yellow-800">Liên Server</span>
          </h2>
          <p className="text-xs text-slate-400">
            Hợp nhất cả hai phái Ngự Thú Tu Tiên và Cổ Sư Luyện Cổ, xếp hạng theo TỔNG CHIẾN LỰC.
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-800 bg-[#091513] overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-black/40 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Hạng</th>
              <th className="py-3 px-4">Đạo Hiệu</th>
              <th className="py-3 px-4">Đạo Lộ</th>
              <th className="py-3 px-4">Cảnh Giới</th>
              <th className="py-3 px-4 text-right">Chiến Lực 🗡️</th>
              <th className="py-3 px-4 text-right">ELO 🏆</th>
              <th className="py-3 px-4 text-center">Thắng/Thua</th>
              <th className="py-3 px-4 text-right">Streak 🔥</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {entries.map((item) => {
              const isMe = item.username === currentUsername;
              return (
                <tr
                  key={item.player_id}
                  className={`transition hover:bg-slate-800/30 ${
                    isMe ? 'bg-cyan-950/20 font-semibold' : ''
                  }`}
                >
                  <td className="py-3 px-4">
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

                  <td className="py-3 px-4">
                    <span className={isMe ? 'text-cyan-300' : 'text-slate-200'}>
                      {item.username} {isMe && '(Bạn)'}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border font-medium ${
                        item.faction === 'NguThu'
                          ? 'text-cyan-300 bg-cyan-950/80 border-cyan-800'
                          : 'text-rose-300 bg-rose-950/80 border-rose-800'
                      }`}
                    >
                      {item.faction === 'NguThu' ? '🦁 Ngự Thú' : '🦗 Cổ Sư'}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-slate-300 font-medium">
                    {item.realm_name}
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold text-yellow-400">
                    {item.combat_power.toLocaleString()}
                  </td>

                  <td className="py-3 px-4 text-right font-mono text-cyan-300">
                    {item.elo_rating}
                  </td>

                  <td className="py-3 px-4 text-center text-slate-400 font-mono">
                    {item.win_loss[0]}/{item.win_loss[1]}
                  </td>

                  <td className="py-3 px-4 text-right text-amber-400 font-mono">
                    {item.streak_days} ngày
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
