import React, { useState } from 'react';
import { PlayerProfile, AiFocusStatus } from '../types';
import {
  getSanctuaryBg,
  getPetArt,
  getGuArt,
  getCompanionDialogue,
} from '../utils/petAssets';
import { Sparkles, Clock, Utensils, AlertTriangle, UserX } from 'lucide-react';

interface SanctuaryHomeProps {
  profile: PlayerProfile;
  aiStatus: AiFocusStatus;
  onOpenModal: (modal: 'TuLuyen' | 'DongHanh' | 'Gacha') => void;
  addToast: (msg: string) => void;
}

export const SanctuaryHome: React.FC<SanctuaryHomeProps> = ({
  profile,
  aiStatus,
  onOpenModal,
  addToast,
}) => {
  const [activeBubble, setActiveBubble] = useState<{ id: string; text: string } | null>(null);
  const [hoppingId, setHoppingId] = useState<string | null>(null);

  const isNguThu = profile.faction === 'NguThu';
  const sanctuaryBg = getSanctuaryBg(profile.faction);

  const handleInteract = (id: string, name: string) => {
    setHoppingId(id);
    const quote = getCompanionDialogue(profile.faction, name);
    setActiveBubble({ id, text: quote });
    addToast(`❤️ ${name}: "${quote}"`);

    setTimeout(() => {
      setHoppingId((cur) => (cur === id ? null : cur));
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-0 overflow-hidden select-none">
      {/* Full-Screen Scenic Xianxia Sanctuary Artwork */}
      <img
        src={sanctuaryBg}
        alt="Động Phủ Tu Tiên"
        className="w-full h-full object-cover object-center scale-[1.01]"
      />

      {/* Atmospheric Vignette for Crisp Game HUD Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050a09]/90 via-transparent to-[#050a09]/70 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050a09]/45 via-transparent to-[#050a09]/55 pointer-events-none" />

      {/* Center-Top Live AI Warning Pill if Tam Ma or Away while in Home */}
      {aiStatus === 'TamMaXamNhap' && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-red-950/90 border border-red-500 text-red-200 text-xs font-bold flex items-center gap-2 shadow-xl animate-bounce">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <span>⚠️ TÂM MA XÂM NHẬP! AI phát hiện điện thoại — Mau cất đi!</span>
        </div>
      )}
      {aiStatus === 'LyKhaiViTri' && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-amber-950/90 border border-amber-500 text-amber-200 text-xs font-bold flex items-center gap-2 shadow-xl animate-pulse">
          <UserX className="w-4 h-4 text-amber-400" />
          <span>🪑 Rời Khỏi Ghế — Đồng hồ Pomodoro đang tạm dừng!</span>
        </div>
      )}

      {/* CENTER-BOTTOM INTERACTIVE PET / GU STAGE ON THE JADE TERRACE */}
      <div className="absolute inset-x-0 bottom-20 z-10 flex flex-col items-center px-24">
        <div className="flex flex-wrap items-end justify-center gap-10">
          {isNguThu ? (
            profile.active_pets.length > 0 ? (
              profile.active_pets.map((pet, idx) => {
                const art = getPetArt(pet.name);
                const isHopping = hoppingId === pet.id;
                const showBubble = activeBubble?.id === pet.id;
                const ringClass =
                  pet.rarity === 'SSR'
                    ? 'ring-amber-400 shadow-[0_0_38px_rgba(251,191,36,0.6)]'
                    : pet.rarity === 'SR'
                    ? 'ring-purple-400 shadow-[0_0_30px_rgba(192,132,252,0.5)]'
                    : 'ring-cyan-400 shadow-[0_0_26px_rgba(34,211,238,0.45)]';

                return (
                  <div key={pet.id} className="relative flex flex-col items-center group">
                    {/* Speech Bubble */}
                    {showBubble && (
                      <div className="mb-3 max-w-[250px] px-3.5 py-2 rounded-2xl bg-black/85 border border-amber-400/50 text-xs text-amber-100 text-center shadow-2xl backdrop-blur-md">
                        {activeBubble.text}
                      </div>
                    )}

                    {/* Clickable Pet Medallion */}
                    <button
                      type="button"
                      onClick={() => handleInteract(pet.id, pet.name)}
                      className={`relative cursor-pointer focus:outline-none ${
                        isHopping
                          ? 'animate-pet-hop'
                          : idx % 2 === 0
                          ? 'animate-pet-idle'
                          : 'animate-float-delayed'
                      }`}
                      title="Bấm để vuốt ve linh thú!"
                    >
                      <div
                        className={`w-36 h-36 rounded-full overflow-hidden ring-3 ${ringClass} transition-transform duration-300 group-hover:scale-105 bg-black`}
                      >
                        <img
                          src={art.src}
                          style={art.filter ? { filter: art.filter } : undefined}
                          alt={pet.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Rarity Tag */}
                      {pet.rarity && (
                        <span
                          className={`absolute -top-1 -left-1 text-[10px] font-black px-2 py-0.5 rounded-full border shadow ${
                            pet.rarity === 'SSR'
                              ? 'bg-amber-400 text-slate-950 border-amber-200'
                              : pet.rarity === 'SR'
                              ? 'bg-purple-600 text-white border-purple-300'
                              : 'bg-cyan-700 text-white border-cyan-300'
                          }`}
                        >
                          {pet.rarity}
                        </span>
                      )}

                      <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-rose-500/95 text-white text-sm flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition">
                        ❤️
                      </span>
                    </button>

                    {/* Ground Shadow */}
                    <div className="w-24 h-3 rounded-full bg-black/60 blur-sm mt-2" />

                    {/* Nameplate */}
                    <div className="mt-1 px-3.5 py-1 rounded-full bg-black/75 border border-amber-500/35 backdrop-blur-md flex items-center gap-2 shadow-lg">
                      <span className="text-xs font-bold text-white">{pet.name}</span>
                      <span className="text-[10px] text-amber-300 font-mono font-bold">
                        Lv.{pet.level}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <button
                onClick={() => onOpenModal('Gacha')}
                className="px-6 py-3 rounded-2xl xianxia-panel text-amber-200 text-xs font-bold hover:brightness-110 transition flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                Động phủ đang trống — Vào Tụ Bảo Bồn triệu hồi Linh Thú ngay!
              </button>
            )
          ) : profile.active_gus.length > 0 ? (
            profile.active_gus.map((gu, idx) => {
              const art = getGuArt(gu.name);
              const isHopping = hoppingId === gu.id;
              const showBubble = activeBubble?.id === gu.id;
              const ringClass =
                gu.rarity === 'SSR'
                  ? 'ring-amber-400 shadow-[0_0_38px_rgba(251,191,36,0.6)]'
                  : 'ring-purple-400 shadow-[0_0_30px_rgba(192,132,252,0.55)]';

              return (
                <div key={gu.id} className="relative flex flex-col items-center group">
                  {showBubble && (
                    <div className="mb-3 max-w-[250px] px-3.5 py-2 rounded-2xl bg-black/85 border border-purple-400/50 text-xs text-purple-100 text-center shadow-2xl backdrop-blur-md">
                      {activeBubble.text}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleInteract(gu.id, gu.name)}
                    className={`relative cursor-pointer focus:outline-none ${
                      isHopping
                        ? 'animate-pet-hop'
                        : idx % 2 === 0
                        ? 'animate-pet-idle'
                        : 'animate-float-delayed'
                    }`}
                  >
                    <div
                      className={`w-36 h-36 rounded-full overflow-hidden ring-3 ${ringClass} transition-transform duration-300 group-hover:scale-105 bg-black`}
                    >
                      <img
                        src={art.src}
                        style={art.filter ? { filter: art.filter } : undefined}
                        alt={gu.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </button>

                  <div className="w-24 h-3 rounded-full bg-black/60 blur-sm mt-2" />

                  <div className="mt-1 px-3.5 py-1 rounded-full bg-black/75 border border-purple-500/40 backdrop-blur-md flex items-center gap-2 shadow-lg">
                    <span className="text-xs font-bold text-white">{gu.name}</span>
                    <span className="text-[10px] text-purple-300 font-mono font-bold">
                      Chuyển {gu.chuyen}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <button
              onClick={() => onOpenModal('Gacha')}
              className="px-6 py-3 rounded-2xl xianxia-panel text-purple-200 text-xs font-bold hover:brightness-110 transition flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              Không Khiếu đang trống — Vào Tụ Bảo Bồn thỉnh Cổ Trùng ngay!
            </button>
          )}
        </div>

        {/* Bottom Center Quick Actions Bar (Like a Pet-Raising Game) */}
        <div className="mt-8 flex items-center gap-3">
          <button
            onClick={() => onOpenModal('TuLuyen')}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-[0_0_25px_rgba(245,158,11,0.4)] transition transform hover:scale-105"
          >
            <Clock className="w-4 h-4" />
            🧘 Bắt Đầu Bế Quan (Pomodoro)
          </button>

          <button
            onClick={() => onOpenModal('DongHanh')}
            className="px-5 py-2.5 rounded-full bg-black/75 hover:bg-black/90 border border-amber-500/45 text-amber-200 font-bold text-xs flex items-center gap-2 backdrop-blur-md transition transform hover:scale-105"
          >
            <Utensils className="w-3.5 h-3.5 text-emerald-400" />
            {isNguThu ? 'Chăm Sóc & Nâng Cấp Pet' : 'Cho Cổ Ăn & Tiến Hóa'}
          </button>
        </div>
      </div>
    </div>
  );
};
