import React from 'react';
import { PlayerProfile } from '../types';
import {
  CHARACTER_AVATARS,
  getCharacterAvatar,
  getPetArt,
  getGuArt,
} from '../utils/petAssets';
import { Heart, Sword, Shield, Sparkles, Trophy, Flame, Clock, Award, Check } from 'lucide-react';
import { TIEN_REALMS, CO_REALMS, getRealmInfo } from '../data/realmSystem';

interface CharacterProfileViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  realmDisplay: string;
  combatPower: number;
  addToast: (msg: string) => void;
}

export const CharacterProfileView: React.FC<CharacterProfileViewProps> = ({
  profile,
  setProfile,
  realmDisplay,
  combatPower,
  addToast,
}) => {
  const avatar = getCharacterAvatar(profile.faction, profile.avatar_id);
  const isNguThu = profile.faction === 'NguThu';
  const realmInfo = getRealmInfo(profile);

  // Tính chỉ số bản thể tổng hợp (Chủ nhân + Linh thú / Cổ trùng)
  const totalHp = isNguThu
    ? 200 + profile.active_pets.reduce((s, p) => s + p.max_hp, 0)
    : 250 + profile.active_gus.reduce((s, g) => s + g.hp_bonus, 0);

  const totalAtk = isNguThu
    ? 40 + profile.active_pets.reduce((s, p) => s + p.atk, 0)
    : 45 + profile.active_gus.reduce((s, g) => s + g.atk_bonus, 0);

  const totalDef = isNguThu
    ? 25 + profile.active_pets.reduce((s, p) => s + p.def, 0)
    : 30 + profile.active_gus.reduce((s, g) => s + g.def_bonus, 0);

  const spiritSense = 100 + profile.total_focus_minutes * 2 + profile.current_streak_days * 15;

  const getTitle = () => {
    if (profile.total_focus_minutes >= 600) return 'Vô Thượng Đạo Tôn';
    if (profile.total_focus_minutes >= 200) return 'Khổ Tu Chân Nhân';
    if (profile.win_count >= 5) return 'Lôi Đài Kiếm Chủ';
    if (profile.focus_sessions_completed >= 2) return 'Tinh Tấn Đạo Giả';
    return 'Tân Thủ Nhập Đạo';
  };

  const handleChangeAvatar = (avatarId: string, name: string) => {
    setProfile((prev) => ({ ...prev, avatar_id: avatarId }));
    addToast(`✨ Đã chuyển đổi pháp tướng thành [${name}]!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: FULL CHARACTER PORTRAIT & AVATAR SELECTOR */}
      <div className="lg:col-span-5 space-y-4">
        <div className="xianxia-panel rounded-2xl p-4 relative overflow-hidden">
          <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden border border-amber-500/40 bg-black shadow-2xl">
            <img
              src={avatar.src}
              alt={avatar.name}
              style={avatar.filter ? { filter: avatar.filter } : undefined}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060a09] via-transparent to-transparent" />

            {/* Floating Title & Nameplate */}
            <div className="absolute bottom-3 left-3 right-3 text-center">
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 backdrop-blur-md mb-1">
                【 {getTitle()} 】
              </span>
              <h2 className="text-xl font-extrabold text-white drop-shadow font-xianxia">
                {profile.username}
              </h2>
              <p className="text-xs text-cyan-300 font-medium">{realmDisplay}</p>
            </div>
          </div>

          {/* Avatar Switcher */}
          <div className="mt-4">
            <p className="text-[11px] uppercase tracking-wider text-amber-300/80 font-semibold mb-2">
              Đổi Pháp Tướng Chân Dung
            </p>
            <div className="grid grid-cols-4 gap-2">
              {CHARACTER_AVATARS.map((opt) => {
                const selected = avatar.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChangeAvatar(opt.id, opt.name)}
                    className={`relative rounded-lg overflow-hidden aspect-square border-2 transition ${
                      selected
                        ? 'border-amber-400 shadow-lg shadow-amber-500/30 scale-105'
                        : 'border-slate-800 hover:border-slate-600 opacity-75 hover:opacity-100'
                    }`}
                    title={opt.name}
                  >
                    <img
                      src={opt.src}
                      alt={opt.name}
                      style={opt.filter ? { filter: opt.filter } : undefined}
                      className="w-full h-full object-cover object-top"
                    />
                    {selected && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: CULTIVATOR STATS, LINH CAN & ACHIEVEMENTS */}
      <div className="lg:col-span-7 space-y-5">
        {/* Căn Cốt & Linh Căn */}
        <div className="xianxia-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
            <h3 className="text-sm font-bold text-amber-200 tracking-wide uppercase flex items-center gap-2 font-xianxia">
              <Award className="w-4 h-4 text-amber-400" />
              Ngọc Giản Căn Cốt Tu Sĩ
            </h3>
            <span className="text-sm font-mono font-extrabold text-amber-300">
              ⚔️ {combatPower.toLocaleString()} Chiến Lực
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-black/40 border border-slate-800/90">
              <span className="text-[10px] text-slate-400 uppercase block">Đạo Lộ Tu Hành</span>
              <span className="text-sm font-bold text-white mt-0.5 block">
                {isNguThu ? '✨ Chính Đạo • Tu Sĩ' : '🦗 Kỳ Đạo • Cổ Sư'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-slate-800/90">
              <span className="text-[10px] text-slate-400 uppercase block">Tư Chất / Linh Căn</span>
              <span className="text-xs font-bold text-emerald-300 mt-1 block">
                {profile.linh_can || 'Thiên Lôi Dị Linh Căn (Cực Phẩm)'}
              </span>
            </div>
          </div>

          {/* 4 Core RPG Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-900/40 text-center">
              <Heart className="w-4 h-4 text-rose-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Sinh Lực</span>
              <span className="text-sm font-mono font-bold text-rose-200">{totalHp}</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-900/40 text-center">
              <Sword className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Công Kích</span>
              <span className="text-sm font-mono font-bold text-amber-200">{totalAtk}</span>
            </div>
            <div className="p-3 rounded-xl bg-sky-950/20 border border-sky-900/40 text-center">
              <Shield className="w-4 h-4 text-sky-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Phòng Ngự</span>
              <span className="text-sm font-mono font-bold text-sky-200">{totalDef}</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-900/40 text-center">
              <Sparkles className="w-4 h-4 text-purple-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Thần Thức</span>
              <span className="text-sm font-mono font-bold text-purple-200">{spiritSense}</span>
            </div>
          </div>
        </div>

        {/* Thành Tích Bế Quan & Đấu Pháp */}
        <div className="xianxia-panel rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200 border-b border-amber-500/20 pb-2">
            📜 Đạo Quả & Chiến Tích
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
              <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                <Clock className="w-3 h-3 text-cyan-400" /> Bế Quan
              </div>
              <p className="font-mono font-bold text-white text-sm mt-1">
                {profile.total_focus_minutes} phút
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
              <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                <Flame className="w-3 h-3 text-amber-400" /> Chuỗi Ngày
              </div>
              <p className="font-mono font-bold text-amber-300 text-sm mt-1">
                {profile.current_streak_days} ngày
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
              <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                <Trophy className="w-3 h-3 text-yellow-400" /> Điểm ELO
              </div>
              <p className="font-mono font-bold text-yellow-300 text-sm mt-1">
                {profile.elo_rating}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
              <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                ⚔️ Thắng / Thua
              </div>
              <p className="font-mono font-bold text-emerald-300 text-sm mt-1">
                {profile.win_count} / {profile.loss_count}
              </p>
            </div>
          </div>
        </div>

        {/* Đồng Hành Xuất Chiến */}
        <div className="xianxia-panel rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200 border-b border-amber-500/20 pb-2">
            {isNguThu ? '🦁 Linh Thú Hộ Pháp Đang Xuất Chiến' : '🦗 Cổ Trùng Bản Mệnh Trong Không Khiếu'}
          </h3>

          <div className="flex flex-wrap gap-3">
            {isNguThu
              ? profile.active_pets.map((pet) => {
                  const art = getPetArt(pet.name);
                  return (
                    <div
                      key={pet.id}
                      className="flex items-center gap-2.5 p-2 pr-3.5 rounded-xl bg-black/50 border border-amber-500/25"
                    >
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-cyan-500/40 bg-black">
                        <img
                          src={art.src}
                          alt={pet.name}
                          style={art.filter ? { filter: art.filter } : undefined}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{pet.name}</p>
                        <p className="text-[10px] text-amber-300">
                          Lv.{pet.level} • Hệ {pet.element}
                        </p>
                      </div>
                    </div>
                  );
                })
              : profile.active_gus.map((gu) => {
                  const art = getGuArt(gu.name);
                  return (
                    <div
                      key={gu.id}
                      className="flex items-center gap-2.5 p-2 pr-3.5 rounded-xl bg-black/50 border border-purple-500/30"
                    >
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-purple-500/40 bg-black">
                        <img
                          src={art.src}
                          alt={gu.name}
                          style={art.filter ? { filter: art.filter } : undefined}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{gu.name}</p>
                        <p className="text-[10px] text-purple-300">
                          Chuyển {gu.chuyen} • {gu.role}
                        </p>
                      </div>
                    </div>
                  );
                })}
          </div>
        </div>

        {/* BẢNG 10 ĐẠI CẢNH GIỚI SONG HÀNH (TU TIÊN ⚔️ CỔ SƯ 1–9 CHUYỂN + 10 CHUYỂN TRUYỀN THUYẾT) */}
        <div className="xianxia-panel rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-300">
              ⚖️ Hệ Thống 10 Cảnh Giới Cân Bằng (Tu Tiên ⚔️ Cổ Sư)
            </h3>
            <span className="text-[10px] font-mono text-cyan-300">
              Hiện tại: Bậc {realmInfo.majorTier}/10
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
            {TIEN_REALMS.map((tien, idx) => {
              const co = CO_REALMS[idx];
              const tierNum = idx + 1;
              const isCurrent = realmInfo.majorTier === tierNum;
              const isPassed = realmInfo.majorTier > tierNum;
              const isLegend = tierNum === 10;
              return (
                <div
                  key={tien.key}
                  className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 ${
                    isCurrent
                      ? 'border-amber-400 bg-amber-950/50 text-amber-100 font-bold'
                      : isLegend
                      ? 'border-yellow-500/40 bg-yellow-950/20 text-yellow-200'
                      : isPassed
                      ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300'
                      : 'border-slate-800 bg-black/40 text-slate-400'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono opacity-75 mr-1">B{tierNum}.</span>
                    {tien.name}
                  </span>
                  <span className="text-[10px] opacity-60">⚔️</span>
                  <span className="truncate text-right">{co.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
