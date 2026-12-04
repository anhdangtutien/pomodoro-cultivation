import React, { useState } from 'react';
import { PlayerProfile, AiFocusStatus } from '../types';
import {
  getSanctuaryBg,
  SANCTUARY_BACKGROUNDS,
  getPentagonSlotPositions,
  getPetArt,
  getGuArt,
  getCompanionDialogue,
} from '../utils/petAssets';
import { getUnitFiveElement } from '../data/combatSkills';
import { formatPetRealm } from '../data/realmSystem';
import { AnimatedUnitSprite } from './AnimatedUnitSprite';
import { Sparkles, Clock, AlertTriangle, UserX, Image as ImageIcon } from 'lucide-react';

interface SanctuaryHomeProps {
  profile: PlayerProfile;
  aiStatus: AiFocusStatus;
  onOpenModal: (modal: 'TuLuyen' | 'DongHanh' | 'Gacha') => void;
  onInspectCompanion?: (id: string) => void;
  addToast: (msg: string) => void;
}

export const SanctuaryHome: React.FC<SanctuaryHomeProps> = ({
  profile,
  aiStatus,
  onOpenModal,
  onInspectCompanion,
  addToast,
}) => {
  const [activeBubble, setActiveBubble] = useState<{ id: string; text: string } | null>(null);
  const [hoppingId, setHoppingId] = useState<string | null>(null);
  const [showBgPicker, setShowBgPicker] = useState(false);

  const isNguThu = profile.faction === 'NguThu';
  const defaultBgId = isNguThu ? 'dong-phu' : 'co-quang';
  const [selectedBgId, setSelectedBgId] = useState<string>(() => {
    try {
      return localStorage.getItem('pv_home_bg_id') || '';
    } catch {
      return '';
    }
  });

  const activeBgObj =
    SANCTUARY_BACKGROUNDS.find((b) => b.id === selectedBgId) ||
    SANCTUARY_BACKGROUNDS.find((b) => b.id === defaultBgId);
  const sanctuaryBg = activeBgObj ? activeBgObj.src : getSanctuaryBg(profile.faction);

  const handleSelectBg = (bgId: string) => {
    setSelectedBgId(bgId);
    try {
      localStorage.setItem('pv_home_bg_id', bgId);
    } catch {
      // ignore storage error
    }
    setShowBgPicker(false);
    const chosen = SANCTUARY_BACKGROUNDS.find((b) => b.id === bgId);
    if (chosen) addToast(`🖼️ Đã đổi cảnh Động Phủ: ${chosen.name}`);
  };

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

      {/* CENTER-BOTTOM INTERACTIVE PET / GU PENTAGON FORMATION STAGE */}
      <div className="absolute inset-x-0 bottom-16 z-10 flex flex-col items-center px-4 sm:px-8">
        {isNguThu ? (
          (() => {
            const displayPets = [
              ...profile.active_pets.map((pet) => ({ pet, isAssist: false })),
              ...(profile.assist_pet ? [{ pet: profile.assist_pet, isAssist: true }] : []),
            ].slice(0, 5);
            if (displayPets.length === 0) {
              return (
                <button
                  onClick={() => onOpenModal('Gacha')}
                  className="px-6 py-3 rounded-2xl xianxia-panel text-amber-200 text-xs font-bold hover:brightness-110 transition flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Động phủ đang trống — Vào Tụ Bảo Bồn triệu hồi Linh Thú ngay!
                </button>
              );
            }
            const slots = getPentagonSlotPositions(displayPets.length);
            return (
              <div className="relative w-full max-w-[760px] h-[350px] sm:h-[385px]">
                {slots.length >= 3 && (
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
                  >
                    <polygon
                      points={slots.map((s) => `${s.left},${s.top}`).join(' ')}
                      fill="rgba(251,191,36,0.04)"
                      stroke="rgba(251,191,36,0.55)"
                      strokeWidth="0.45"
                      strokeDasharray="1.8 1.4"
                    />
                  </svg>
                )}
                {displayPets.map(({ pet, isAssist }, idx) => {
                  const pos = slots[idx] || slots[slots.length - 1];
                  const art = getPetArt(pet.name, pet.evolution_stage);
                  const isHopping = hoppingId === pet.id;
                  const showBubble = activeBubble?.id === pet.id;
                  const ringClass = isAssist
                    ? 'ring-rose-400 shadow-[0_0_32px_rgba(244,63,94,0.55)]'
                    : pet.rarity === 'UR' || pet.rarity === 'LR'
                    ? 'ring-rose-500 shadow-[0_0_38px_rgba(244,63,94,0.65)]'
                    : pet.rarity === 'SSR'
                    ? 'ring-amber-400 shadow-[0_0_38px_rgba(251,191,36,0.6)]'
                    : pet.rarity === 'SR'
                    ? 'ring-purple-400 shadow-[0_0_30px_rgba(192,132,252,0.5)]'
                    : 'ring-cyan-400 shadow-[0_0_26px_rgba(34,211,238,0.45)]';

                  return (
                    <div
                      key={pet.id}
                      style={{ left: `${pos.left}%`, top: `${pos.top}%`, transform: 'translate(-50%, -50%)' }}
                      className={`absolute flex flex-col items-center group ${showBubble ? 'z-30' : 'z-10'}`}
                    >
                      {showBubble && (
                        <div
                          className={`absolute left-1/2 -translate-x-1/2 z-40 w-max max-w-[230px] px-3.5 py-2 rounded-2xl bg-black/90 border border-amber-400/55 text-xs text-amber-100 text-center shadow-2xl backdrop-blur-md pointer-events-none ${
                            pos.bubbleBelow ? 'top-full mt-2' : 'bottom-full mb-2.5'
                          }`}
                        >
                          {activeBubble.text}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          handleInteract(pet.id, pet.name);
                          onInspectCompanion?.(pet.id);
                        }}
                        className={`relative cursor-pointer focus:outline-none transition-transform duration-300 group-hover:scale-105 ${
                          isHopping ? 'animate-pet-hop' : ''
                        }`}
                        title="Nhấn để xem chi tiết, cho ăn & tiến hóa!"
                      >
                        <div className={`p-1 rounded-3xl ring-2 ${ringClass}`}>
                          <AnimatedUnitSprite
                            name={pet.species || pet.name}
                            artSrc={art.src}
                            artFilter={art.filter}
                            element={getUnitFiveElement(pet.species || pet.name, 'NguThu')}
                            size="md"
                            evolutionStage={pet.evolution_stage || 0}
                          />
                        </div>

                        {isAssist ? (
                          <span className="absolute -top-1 -left-1 text-[9px] font-black px-2 py-0.5 rounded-full border shadow bg-rose-600 text-white border-rose-300">
                            ✨ Phụ Trợ
                          </span>
                        ) : (
                          pet.rarity && (
                            <span
                              className={`absolute -top-1 -left-1 text-[9px] font-black px-2 py-0.5 rounded-full border shadow ${
                                pet.rarity === 'SSR' || pet.rarity === 'UR'
                                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                                  : pet.rarity === 'SR'
                                  ? 'bg-purple-600 text-white border-purple-300'
                                  : 'bg-cyan-700 text-white border-cyan-300'
                              }`}
                            >
                              {pet.rarity}
                            </span>
                          )
                        )}

                        <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-rose-500/95 text-white text-xs flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition">
                          ❤️
                        </span>
                      </button>

                      <div className="w-20 h-2.5 rounded-full bg-black/60 blur-sm mt-1.5" />

                      <div className="mt-1 px-3 py-0.5 rounded-full bg-black/80 border border-amber-500/35 backdrop-blur-md flex items-center gap-1.5 shadow-lg whitespace-nowrap">
                        <span className="text-[11px] font-bold text-white max-w-[140px] truncate">{pet.name}</span>
                        <span className="text-[10px] text-amber-300 font-mono font-bold shrink-0">
                          {formatPetRealm(pet.level)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()
        ) : (() => {
          const displayGus = [
            ...profile.active_gus.map((gu) => ({ gu, isAssist: false })),
            ...(profile.assist_gu ? [{ gu: profile.assist_gu, isAssist: true }] : []),
          ].slice(0, 5);
          if (displayGus.length === 0) {
            return (
              <button
                onClick={() => onOpenModal('Gacha')}
                className="px-6 py-3 rounded-2xl xianxia-panel text-purple-200 text-xs font-bold hover:brightness-110 transition flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-purple-400" />
                Không Khiếu đang trống — Vào Tụ Bảo Bồn thỉnh Cổ Trùng ngay!
              </button>
            );
          }
          const slots = getPentagonSlotPositions(displayGus.length);
          return (
            <div className="relative w-full max-w-[760px] h-[350px] sm:h-[385px]">
              {slots.length >= 3 && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
                >
                  <polygon
                    points={slots.map((s) => `${s.left},${s.top}`).join(' ')}
                    fill="rgba(168,85,247,0.05)"
                    stroke="rgba(192,132,252,0.55)"
                    strokeWidth="0.45"
                    strokeDasharray="1.8 1.4"
                  />
                </svg>
              )}
              {displayGus.map(({ gu, isAssist }, idx) => {
                const pos = slots[idx] || slots[slots.length - 1];
                const art = getGuArt(gu.name, gu.evolution_stage);
                const isHopping = hoppingId === gu.id;
                const showBubble = activeBubble?.id === gu.id;
                const ringClass = isAssist
                  ? 'ring-rose-400 shadow-[0_0_32px_rgba(244,63,94,0.55)]'
                  : gu.rarity === 'UR' || gu.rarity === 'LR'
                  ? 'ring-rose-500 shadow-[0_0_38px_rgba(244,63,94,0.65)]'
                  : gu.rarity === 'SSR'
                  ? 'ring-amber-400 shadow-[0_0_38px_rgba(251,191,36,0.6)]'
                  : gu.rarity === 'SR'
                  ? 'ring-purple-400 shadow-[0_0_30px_rgba(192,132,252,0.55)]'
                  : 'ring-cyan-400 shadow-[0_0_26px_rgba(34,211,238,0.45)]';

                return (
                  <div
                    key={gu.id}
                    style={{ left: `${pos.left}%`, top: `${pos.top}%`, transform: 'translate(-50%, -50%)' }}
                    className={`absolute flex flex-col items-center group ${showBubble ? 'z-30' : 'z-10'}`}
                  >
                    {showBubble && (
                      <div
                        className={`absolute left-1/2 -translate-x-1/2 z-40 w-max max-w-[230px] px-3.5 py-2 rounded-2xl bg-black/90 border border-purple-400/55 text-xs text-purple-100 text-center shadow-2xl backdrop-blur-md pointer-events-none ${
                          pos.bubbleBelow ? 'top-full mt-2' : 'bottom-full mb-2.5'
                        }`}
                      >
                        {activeBubble.text}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        handleInteract(gu.id, gu.name);
                        onInspectCompanion?.(gu.id);
                      }}
                      className={`relative cursor-pointer focus:outline-none transition-transform duration-300 group-hover:scale-105 ${
                        isHopping ? 'animate-pet-hop' : ''
                      }`}
                      title="Nhấn để xem chi tiết, cho ăn & tiến hóa!"
                    >
                      <div className={`p-1 rounded-3xl ring-2 ${ringClass}`}>
                        <AnimatedUnitSprite
                          name={gu.name}
                          artSrc={art.src}
                          artFilter={art.filter}
                          element={getUnitFiveElement(gu.name, 'CoSu')}
                          size="md"
                          evolutionStage={gu.evolution_stage || 0}
                        />
                      </div>
                      {isAssist && (
                        <span className="absolute -top-1 -left-1 text-[9px] font-black px-2 py-0.5 rounded-full border shadow bg-rose-600 text-white border-rose-300">
                          ✨ Phụ Trợ
                        </span>
                      )}
                    </button>

                    <div className="w-20 h-2.5 rounded-full bg-black/60 blur-sm mt-1.5" />

                    <div className="mt-1 px-3 py-0.5 rounded-full bg-black/80 border border-purple-500/40 backdrop-blur-md flex items-center gap-1.5 shadow-lg whitespace-nowrap">
                      <span className="text-[11px] font-bold text-white max-w-[140px] truncate">{gu.name}</span>
                      <span className="text-[10px] text-purple-300 font-mono font-bold shrink-0">
                        Chuyển {gu.chuyen}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* Bottom Center Quick Actions Bar (Like a Pet-Raising Game) */}
        <div className="mt-4 relative flex flex-wrap items-center justify-center gap-2.5">
          {showBgPicker && (
            <div className="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 z-40 w-[340px] sm:w-[460px] rounded-2xl border border-amber-400/45 bg-[#070d12]/95 p-3 shadow-2xl backdrop-blur-xl space-y-2">
              <div className="flex items-center justify-between text-[11px] font-black text-amber-200">
                <span>🖼️ Chọn Phong Cảnh Động Phủ (5 Cảnh)</span>
                <button
                  type="button"
                  onClick={() => setShowBgPicker(false)}
                  className="text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SANCTUARY_BACKGROUNDS.map((bg) => {
                  const isCur = activeBgObj?.id === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => handleSelectBg(bg.id)}
                      className={`group rounded-xl overflow-hidden border text-left transition ${
                        isCur
                          ? 'border-amber-400 ring-1 ring-amber-400/70'
                          : 'border-slate-700 hover:border-amber-400/60'
                      }`}
                    >
                      <div className="h-14 w-full overflow-hidden bg-black">
                        <img
                          src={bg.src}
                          alt={bg.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      </div>
                      <div className="px-2 py-1 text-[10px] font-bold text-white truncate bg-black/80">
                        {isCur ? `✓ ${bg.name}` : bg.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            onClick={() => onOpenModal('TuLuyen')}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-[0_0_25px_rgba(245,158,11,0.4)] transition transform hover:scale-105"
          >
            <Clock className="w-4 h-4" />
            🧘 Bắt Đầu Bế Quan (Pomodoro)
          </button>

          <button
            type="button"
            onClick={() => setShowBgPicker((v) => !v)}
            className={`px-4 py-2.5 rounded-full border font-bold text-xs flex items-center gap-1.5 backdrop-blur-md transition transform hover:scale-105 ${
              showBgPicker
                ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                : 'bg-black/75 hover:bg-black/90 border-cyan-500/45 text-cyan-200'
            }`}
            title="Đổi hình nền Động Phủ / Cổ Động ở trang chủ"
          >
            <ImageIcon className="w-3.5 h-3.5 text-cyan-300" />
            Cảnh Động Phủ
          </button>
        </div>
      </div>
    </div>
  );
};
