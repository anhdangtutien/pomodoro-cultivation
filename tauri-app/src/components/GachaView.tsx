import React, { useState } from 'react';
import { GachaReward, PlayerProfile } from '../types';
import { rollBanner, PET_POOL, GU_POOL } from '../data/gachaPool';
import { getPetArt, getGuArt } from '../utils/petAssets';
import { Sparkles, Diamond, Coins, ArrowLeftRight, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GachaViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  pity: number;
  setPity: (p: number) => void;
  addToast: (msg: string) => void;
}

export const GachaView: React.FC<GachaViewProps> = ({
  profile,
  setProfile,
  pity,
  setPity,
  addToast,
}) => {
  const [isRolling, setIsRolling] = useState(false);
  const [lastResults, setLastResults] = useState<GachaReward[]>([]);

  const isNguThu = profile.faction === 'NguThu';
  const currency = isNguThu ? profile.inventory.linh_thach : profile.inventory.nguyen_thach;
  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';

  const getMaxSlots = (): number => {
    if (isNguThu) {
      const r = JSON.stringify(profile.nguthu_realm);
      if (r.includes('LuyenKhi')) return 1;
      if (r.includes('TrucCo')) return 2;
      return 3;
    } else {
      const r = JSON.stringify(profile.cosu_realm);
      if (r.includes('NhatChuyen')) return 2;
      if (r.includes('NhiChuyen')) return 3;
      if (r.includes('TamChuyen')) return 4;
      if (r.includes('TuChuyen')) return 5;
      return 6;
    }
  };

  const handleRoll = (count: 1 | 10) => {
    const cost = count === 1 ? 100 : 900;
    if (currency < cost) {
      addToast(`⚠️ Không đủ ${currencyLabel}! Cần ${cost} ${currencyLabel} (Hãy học thêm Pomodoro để kiếm).`);
      return;
    }
    if (isRolling) return;

    setIsRolling(true);
    setLastResults([]);

    setTimeout(() => {
      const { rewards, newPity } = rollBanner(profile.faction, count, pity);
      setPity(newPity);
      setLastResults(rewards);
      setIsRolling(false);

      const hasSSR = rewards.some((r) => r.rarity === 'SSR');
      if (hasSSR) {
        confetti({ particleCount: 200, spread: 100, origin: { y: 0.45 } });
        addToast('🌟 KINH THIÊN ĐỘNG ĐỊA! Chúc mừng đạo hữu triệu hồi được phẩm chất SSR!');
      } else {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.55 } });
        addToast(`🎲 Hoàn tất triệu hồi x${count}! Vật phẩm đã được chuyển vào kho.`);
      }

      // Cập nhật profile: trừ tiền & thêm phần thưởng
      setProfile((prev) => {
        const inv = { ...prev.inventory };
        if (prev.faction === 'NguThu') {
          inv.linh_thach = Math.max(0, inv.linh_thach - cost);
        } else {
          inv.nguyen_thach = Math.max(0, inv.nguyen_thach - cost);
        }

        const activePets = [...prev.active_pets];
        const petStorage = [...(prev.pet_storage || [])];
        const activeGus = [...prev.active_gus];
        const guStorage = [...(prev.gu_storage || [])];
        const maxSlots = getMaxSlots();

        for (const reward of rewards) {
          if (reward.kind === 'pet' && reward.pet) {
            if (activePets.length < maxSlots) {
              activePets.push(reward.pet);
            } else {
              petStorage.push(reward.pet);
            }
          } else if (reward.kind === 'gu' && reward.gu) {
            if (activeGus.length < maxSlots) {
              activeGus.push(reward.gu);
            } else {
              guStorage.push(reward.gu);
            }
          } else if (reward.kind === 'resource' && reward.resourceBonus) {
            if (reward.resourceBonus.linh_thach) inv.linh_thach += reward.resourceBonus.linh_thach;
            if (reward.resourceBonus.nguyen_thach) inv.nguyen_thach += reward.resourceBonus.nguyen_thach;
            if (reward.resourceBonus.foodKey && reward.resourceBonus.foodAmount) {
              inv[reward.resourceBonus.foodKey] += reward.resourceBonus.foodAmount;
            }
          }
        }

        return {
          ...prev,
          inventory: inv,
          active_pets: activePets,
          pet_storage: petStorage,
          active_gus: activeGus,
          gu_storage: guStorage,
        };
      });
    }, 850);
  };

  // Đổi Pet/Cổ từ Kho Dự Bị vào Slot 1 đội hình chính
  const handleSwapPetToActive = (storageIdx: number) => {
    setProfile((prev) => {
      const storage = [...(prev.pet_storage || [])];
      const active = [...prev.active_pets];
      const picked = storage[storageIdx];
      if (!picked) return prev;

      if (active.length > 0) {
        const replaced = active[0];
        active[0] = picked;
        storage[storageIdx] = replaced;
      } else {
        active.push(picked);
        storage.splice(storageIdx, 1);
      }

      addToast(`✅ Đã đưa [${picked.name}] lên đội hình xuất chiến chính!`);
      return { ...prev, active_pets: active, pet_storage: storage };
    });
  };

  const handleSwapGuToActive = (storageIdx: number) => {
    setProfile((prev) => {
      const storage = [...(prev.gu_storage || [])];
      const active = [...prev.active_gus];
      const picked = storage[storageIdx];
      if (!picked) return prev;

      if (active.length > 0) {
        const replaced = active[0];
        active[0] = picked;
        storage[storageIdx] = replaced;
      } else {
        active.push(picked);
        storage.splice(storageIdx, 1);
      }

      addToast(`✅ Đã trang bị [${picked.name}] vào Không Khiếu xuất chiến!`);
      return { ...prev, active_gus: active, gu_storage: storage };
    });
  };

  const petStorage = profile.pet_storage || [];
  const guStorage = profile.gu_storage || [];

  return (
    <div className="space-y-6">
      {/* Main Gacha Banner */}
      <div
        className={`rounded-2xl border p-6 relative overflow-hidden ${
          isNguThu
            ? 'border-amber-500/30 bg-gradient-to-br from-[#131d19] via-[#0c1614] to-[#1a1509]'
            : 'border-purple-500/30 bg-gradient-to-br from-[#190e24] via-[#0e0916] to-[#1f120b]'
        }`}
      >
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase tracking-widest font-bold text-amber-400 bg-amber-950/70 border border-amber-800/70 px-2.5 py-0.5 rounded-full">
              Tụ Bảo Bồn • Triệu Hồi Tiên Duyên
            </span>
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              {isNguThu ? '🐉 Vạn Thú Cổ Trận (Banner Linh Thú)' : '🦗 Vạn Cổ Bí Quật (Banner Cổ Trùng)'}
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              {isNguThu
                ? `Bể Triệu Hồi gồm ${PET_POOL.length} Linh Thú (6 SSR • 6 SR • 6 R): Chu Tước, Thanh Long, Cửu Vĩ Thiên Hồ, Hỏa Kỳ Lân, Kim Sí Đại Bằng, Ứng Long...`
                : `Bể Triệu Hồi gồm ${GU_POOL.length} Cổ Trùng (5 SSR • 6 SR • 5 R): Xuân Thu Thiền, Toàn Lực Dĩ Phó Cổ, Băng Phách Tiên Cốt Cổ, Hồng Liên Huyết Lệ Cổ...`}
            </p>
          </div>

          {/* Currency & Pity */}
          <div className="flex flex-col items-end gap-2">
            <div className="px-3.5 py-1.5 rounded-xl bg-black/50 border border-slate-800 flex items-center gap-2 text-xs">
              {isNguThu ? (
                <Diamond className="w-4 h-4 text-cyan-400" />
              ) : (
                <Coins className="w-4 h-4 text-amber-400" />
              )}
              <span className="text-slate-400">{currencyLabel}:</span>
              <span className="font-mono font-bold text-white text-sm">{currency}</span>
            </div>
            <div className="text-[11px] text-amber-300 font-medium">
              Bảo hiểm SSR (Pity): <span className="font-mono font-bold">{pity} / 30</span> lượt
            </div>
          </div>
        </div>

        {/* Pity Bar */}
        <div className="mt-4 w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
            style={{ width: `${Math.min(100, (pity / 30) * 100)}%` }}
          />
        </div>

        {/* Roll Buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3 relative z-10">
          <button
            onClick={() => handleRoll(1)}
            disabled={isRolling}
            className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs flex items-center gap-2 transition disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>{isRolling ? 'Đang Triệu Hồi...' : `Quay 1 Lần (100 ${currencyLabel})`}</span>
          </button>

          <button
            onClick={() => handleRoll(10)}
            disabled={isRolling}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
          >
            <Star className="w-4 h-4 fill-slate-950" />
            <span>
              {isRolling ? 'Đang Triệu Hồi...' : `Quay 10 Lần (900 ${currencyLabel} • Bảo Đảm SR+)`}
            </span>
          </button>

          <span className="text-[11px] text-slate-500 ml-auto">
            Tỉ lệ: SSR 6% • SR 24% • R 70%
          </span>
        </div>
      </div>

      {/* Results Area */}
      {lastResults.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-[#0b1311]/90 p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            ✨ Kết Quả Triệu Hồi Gần Nhất ({lastResults.length} vật phẩm)
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {lastResults.map((item) => {
              const cardStyle =
                item.rarity === 'SSR'
                  ? 'border-amber-400 bg-gradient-to-b from-amber-950/60 to-black shadow-lg shadow-amber-500/20'
                  : item.rarity === 'SR'
                  ? 'border-purple-500/70 bg-gradient-to-b from-purple-950/50 to-black'
                  : 'border-slate-800 bg-slate-950/70';

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 text-center flex flex-col items-center justify-between space-y-2 ${cardStyle}`}
                >
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      item.rarity === 'SSR'
                        ? 'bg-amber-400 text-slate-950'
                        : item.rarity === 'SR'
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.rarity}
                  </span>

                  {item.kind === 'pet' || item.kind === 'gu' ? (
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/15 bg-black shadow-md my-1">
                      <img
                        src={item.kind === 'pet' ? getPetArt(item.name).src : getGuArt(item.name).src}
                        style={
                          (item.kind === 'pet' ? getPetArt(item.name).filter : getGuArt(item.name).filter)
                            ? {
                                filter:
                                  item.kind === 'pet'
                                    ? getPetArt(item.name).filter
                                    : getGuArt(item.name).filter,
                              }
                            : undefined
                        }
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="text-3xl py-2">{item.avatar}</div>
                  )}

                  <div>
                    <p className="text-xs font-bold text-white leading-tight">{item.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{item.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Storage / Bench Section (Khi slot chính đã đầy, đổi thú/cổ mới quay được vào đội hình) */}
      {isNguThu && petStorage.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-[#0b1311]/80 p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            📦 Kho Linh Thú Dự Bị ({petStorage.length}) — Bấm để đổi vào Slot 1
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {petStorage.map((pet, idx) => (
              <div
                key={pet.id}
                className="p-3 rounded-xl border border-slate-800 bg-black/40 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    {pet.rarity && (
                      <span
                        className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                          pet.rarity === 'SSR'
                            ? 'bg-amber-400 text-slate-950'
                            : pet.rarity === 'SR'
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        {pet.rarity}
                      </span>
                    )}
                    <span className="text-xs font-bold text-white">{pet.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    HP {pet.max_hp} • Công {pet.atk} • Hệ {pet.element}
                  </p>
                </div>
                <button
                  onClick={() => handleSwapPetToActive(idx)}
                  className="px-2.5 py-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 text-[11px] font-semibold flex items-center gap-1 shrink-0 transition"
                >
                  <ArrowLeftRight className="w-3 h-3" /> Xuất Chiến
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isNguThu && guStorage.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-[#0b1311]/80 p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">
            📦 Kho Cổ Trùng Dự Bị ({guStorage.length}) — Bấm để trang bị vào Không Khiếu
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {guStorage.map((gu, idx) => (
              <div
                key={gu.id}
                className="p-3 rounded-xl border border-slate-800 bg-black/40 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    {gu.rarity && (
                      <span
                        className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                          gu.rarity === 'SSR'
                            ? 'bg-amber-400 text-slate-950'
                            : gu.rarity === 'SR'
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        {gu.rarity}
                      </span>
                    )}
                    <span className="text-xs font-bold text-white">{gu.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Chuyển {gu.chuyen} • +{gu.atk_bonus} Công / +{gu.hp_bonus} HP
                  </p>
                </div>
                <button
                  onClick={() => handleSwapGuToActive(idx)}
                  className="px-2.5 py-1.5 rounded-lg bg-purple-950 hover:bg-purple-900 border border-purple-800 text-purple-300 text-[11px] font-semibold flex items-center gap-1 shrink-0 transition"
                >
                  <ArrowLeftRight className="w-3 h-3" /> Trang Bị
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
