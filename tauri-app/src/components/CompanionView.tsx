import React, { useState } from 'react';
import { PlayerProfile, LinhThu, GuFavoriteFood } from '../types';
import { Utensils, Shield, Sword, Heart, Wind, Lock, PlusCircle, Sparkles, Home } from 'lucide-react';
import confetti from 'canvas-confetti';
import { getSanctuaryBg, getPetArt, getGuArt, getCompanionDialogue } from '../utils/petAssets';
import { getUnitSkillKit } from '../data/combatSkills';

interface CompanionViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

export const CompanionView: React.FC<CompanionViewProps> = ({ profile, setProfile, addToast }) => {
  const [activeBubble, setActiveBubble] = useState<{ id: string; text: string } | null>(null);
  const [hoppingId, setHoppingId] = useState<string | null>(null);

  const handleInteract = (id: string, name: string) => {
    setHoppingId(id);
    const quote = getCompanionDialogue(profile.faction, name);
    setActiveBubble({ id, text: quote });
    addToast(`❤️ ${name}: "${quote}"`);

    setTimeout(() => {
      setHoppingId((cur) => (cur === id ? null : cur));
    }, 600);
  };

  // Số slot tối đa theo cảnh giới
  const getMaxPetSlots = (): number => {
    const realmStr = JSON.stringify(profile.nguthu_realm);
    if (realmStr.includes('PhamNhan')) return 0;
    if (realmStr.includes('LuyenKhi')) return 1;
    if (realmStr.includes('TrucCo')) return 2;
    return 3;
  };

  const maxSlots = getMaxPetSlots();

  // Cho linh thú ăn đan dược
  const handleFeedPet = (index: number) => {
    if (profile.inventory.linh_thach < 20) {
      addToast('⚠️ Không đủ Linh Thạch! Cần 20 Linh Thạch từ các phiên học bài Pomodoro!');
      return;
    }

    setProfile((prev) => {
      const updated = { ...prev };
      updated.inventory = {
        ...prev.inventory,
        linh_thach: prev.inventory.linh_thach - 20,
      };
      const pets = [...prev.active_pets];
      const pet = { ...pets[index] };
      pet.exp += 60;
      if (pet.exp >= pet.max_exp) {
        pet.exp -= pet.max_exp;
        pet.level += 1;
        pet.max_exp = Math.floor(pet.max_exp * 1.25);
        pet.max_hp += 20;
        pet.hp = pet.max_hp;
        pet.atk += 6;
        pet.def += 4;
        pet.spd += 2;

        if (pet.level >= 35) pet.tier = 'HoaHinh';
        else if (pet.level >= 20) pet.tier = 'TruongThanh';
        else if (pet.level >= 10) pet.tier = 'ThieuNien';

        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        addToast(`🎉 Linh thú [${pet.name}] đã thăng lên Cấp ${pet.level}!`);
      } else {
        addToast(`💊 Đã cho [${pet.name}] ăn linh dược (+60 EXP)!`);
      }
      pets[index] = pet;
      updated.active_pets = pets;
      setHoppingId(pet.id);
      setTimeout(() => setHoppingId(null), 600);
      return updated;
    });
  };

  // Thu phục thêm pet khi cảnh giới mở slot
  const handleCatchPet = () => {
    if (profile.active_pets.length >= maxSlots) {
      addToast('⚠️ Đã đạt giới hạn slot của cảnh giới hiện tại! Hãy đột phá cảnh giới để mở thêm!');
      return;
    }

    const availablePets = [
      {
        name: 'Thái Cổ Thanh Long',
        species: 'Thanh Long',
        element: 'Loi' as const,
        rarity: 'SR' as const,
        hp: 150,
        max_hp: 150,
        atk: 35,
        def: 25,
        spd: 22,
        skill_name: 'Long Uy Chấn Nhiếp',
        skill_description: 'Tiếng rồng gầm giảm sát thương của kẻ thù',
      },
      {
        name: 'Băng Tinh Huyền Quy',
        species: 'Huyền Quy',
        element: 'Thuy' as const,
        rarity: 'SR' as const,
        hp: 185,
        max_hp: 185,
        atk: 24,
        def: 38,
        spd: 12,
        skill_name: 'Băng Tinh Huyền Thuẫn',
        skill_description: 'Tạo giáp băng kiên cố hấp thụ đòn đánh',
      },
      {
        name: 'Bạch Hổ U Minh',
        species: 'Bạch Hổ',
        element: 'Kim' as const,
        rarity: 'SR' as const,
        hp: 140,
        max_hp: 140,
        atk: 44,
        def: 20,
        spd: 34,
        skill_name: 'Canh Kim Sát Trảo',
        skill_description: 'Cào xé xuyên phá giáp phòng ngự đối phương',
      },
    ];

    const template = availablePets[(profile.active_pets.length - 1) % availablePets.length];
    const newPet: LinhThu = {
      id: crypto.randomUUID(),
      name: template.name,
      species: template.species,
      element: template.element,
      rarity: template.rarity,
      tier: 'AuThu',
      level: 1,
      exp: 0,
      max_exp: 100,
      hp: template.hp,
      max_hp: template.max_hp,
      atk: template.atk,
      def: template.def,
      spd: template.spd,
      skill_name: template.skill_name,
      skill_description: template.skill_description,
    };

    setProfile((prev) => ({
      ...prev,
      active_pets: [...prev.active_pets, newPet],
    }));

    confetti({ particleCount: 90, spread: 70, origin: { y: 0.5 } });
    addToast(`🎊 Thu phục thành công Linh Thú [${newPet.name}] vào Động Phủ!`);
  };

  // CỔ SƯ: Cho Cổ ăn thức ăn yêu thích
  const handleFeedGu = (index: number) => {
    const gu = profile.active_gus[index];
    const food = gu.favorite_food;

    let foodKey: keyof typeof profile.inventory = 'food_nguyet_lan';
    if (food === 'NguyetLanDiep') foodKey = 'food_nguyet_lan';
    else if (food === 'ThanhTrucTuu') foodKey = 'food_thanh_truc';
    else if (food === 'HacTruNhuc') foodKey = 'food_hac_tru';
    else if (food === 'BachHoaMat') foodKey = 'food_bach_hoa';
    else if (food === 'HoangKimDiep') foodKey = 'food_hoang_kim';
    else if (food === 'LacPhachThuy') foodKey = 'food_lac_phach';
    else if (food === 'ThienNienDoc') foodKey = 'food_thien_nien_doc';

    if (profile.inventory[foodKey] <= 0) {
      addToast(`⚠️ Trong kho không còn món này! Hãy hoàn thành phiên bế quan Pomodoro để thu thập!`);
      return;
    }

    setProfile((prev) => {
      const inv = { ...prev.inventory };
      inv[foodKey] -= 1;
      const gus = [...prev.active_gus];
      const g = { ...gus[index] };
      g.current_food_eaten += 1;
      g.is_dormant = false;
      gus[index] = g;
      setHoppingId(g.id);
      setTimeout(() => setHoppingId(null), 600);
      addToast(`🍃 Đã cho [${g.name}] ăn thức ăn yêu thích (${g.current_food_eaten}/${g.food_needed_for_evolution})!`);
      return { ...prev, inventory: inv, active_gus: gus };
    });
  };

  // CỔ SƯ: Tiến hóa Cổ
  const handleEvolveGu = (index: number) => {
    const gu = profile.active_gus[index];
    if (gu.current_food_eaten < gu.food_needed_for_evolution) {
      addToast(`⚠️ Chưa ăn đủ thức ăn yêu thích (${gu.current_food_eaten}/${gu.food_needed_for_evolution})!`);
      return;
    }

    confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });

    setProfile((prev) => {
      const gus = [...prev.active_gus];
      const g = { ...gus[index] };
      g.chuyen += 1;
      g.current_food_eaten = 0;
      g.food_needed_for_evolution = Math.floor(g.food_needed_for_evolution * 1.8) + 2;

      if (g.name.includes('Nguyệt Quang')) {
        g.name = 'Nguyệt Mang Cổ (Nhị Chuyển)';
        g.atk_bonus += 35;
        g.hp_bonus += 50;
      } else if (g.name.includes('Thiết Bì')) {
        g.name = 'Đồng Cốt Cổ (Nhị Chuyển)';
        g.def_bonus += 40;
        g.hp_bonus += 120;
      } else {
        g.name = `${g.name.split('(')[0].trim()} (Chuyển ${g.chuyen})`;
        g.atk_bonus += 30;
        g.hp_bonus += 60;
      }

      gus[index] = g;
      addToast(`🔥 TUYỆT HẢO! Cổ trùng đã ăn no thức ăn yêu thích và TIẾN HÓA thành [${g.name}]!`);
      return { ...prev, active_gus: gus };
    });
  };

  const getFoodDisplayName = (food: GuFavoriteFood): string => {
    switch (food) {
      case 'NguyetLanDiep': return '🍃 Nguyệt Lan Diệp';
      case 'ThanhTrucTuu': return '🍶 Thanh Trúc Tửu';
      case 'HacTruNhuc': return '🥩 Hắc Trư Nhục';
      case 'BachHoaMat': return '🍯 Bách Hoa Mật';
      case 'HoangKimDiep': return '✨ Hoàng Kim Diệp';
      case 'LacPhachThuy': return '💧 Lạc Phách Thủy';
      case 'ThienNienDoc': return '☠️ Thiên Niên Độc';
      default: return food;
    }
  };

  const getFoodStock = (food: GuFavoriteFood): number => {
    switch (food) {
      case 'NguyetLanDiep': return profile.inventory.food_nguyet_lan;
      case 'ThanhTrucTuu': return profile.inventory.food_thanh_truc;
      case 'HacTruNhuc': return profile.inventory.food_hac_tru;
      case 'BachHoaMat': return profile.inventory.food_bach_hoa;
      case 'HoangKimDiep': return profile.inventory.food_hoang_kim;
      case 'LacPhachThuy': return profile.inventory.food_lac_phach;
      case 'ThienNienDoc': return profile.inventory.food_thien_nien_doc;
      default: return 0;
    }
  };

  const getPetTierName = (tier: string): string => {
    switch (tier) {
      case 'AuThu': return 'Ấu Thú';
      case 'ThieuNien': return 'Thiếu Niên Kỳ';
      case 'TruongThanh': return 'Trưởng Thành Kỳ';
      case 'HoaHinh': return 'Hóa Hình Thần Thú';
      default: return tier;
    }
  };

  const isNguThu = profile.faction === 'NguThu';
  const sanctuaryBg = getSanctuaryBg(profile.faction);

  return (
    <div className="space-y-6">
      {/* ================================================================ */}
      {/* 🏡 ĐỘNG PHỦ NUÔI PET / KHÔNG KHIẾU ĐỘNG THIÊN (INTERACTIVE HOME) */}
      {/* ================================================================ */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl min-h-[300px] flex flex-col justify-between">
        {/* Background Artwork */}
        <img
          src={sanctuaryBg}
          alt="Động Phủ Tu Tiên"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Atmospheric Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060a09] via-[#060a09]/45 to-[#060a09]/70" />

        {/* Sanctuary Top Bar */}
        <div className="relative z-10 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 bg-black/55 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10">
            <Home className="w-4 h-4 text-cyan-400" />
            <div>
              <h2 className="text-xs font-bold text-white tracking-wide">
                {isNguThu ? 'Động Phủ Linh Thú (Home)' : 'Không Khiếu Động Thiên (Home)'}
              </h2>
              <p className="text-[10px] text-slate-300">
                Bấm trực tiếp vào đồng hành bên dưới để vuốt ve & trò chuyện!
              </p>
            </div>
          </div>

          {isNguThu && profile.active_pets.length < maxSlots && (
            <button
              onClick={handleCatchPet}
              className="px-3.5 py-2 rounded-xl bg-cyan-600/90 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg backdrop-blur-md transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Thu Phục Thêm Linh Thú ({profile.active_pets.length}/{maxSlots})
            </button>
          )}
        </div>

        {/* Interactive Pets / Gus Standing on the Sanctuary Terrace */}
        <div className="relative z-10 px-6 pb-6 pt-10 flex flex-wrap items-end justify-center gap-8">
          {isNguThu ? (
            profile.active_pets.length > 0 ? (
              profile.active_pets.map((pet, idx) => {
                const isHopping = hoppingId === pet.id;
                const showBubble = activeBubble?.id === pet.id;
                const ringClass =
                  pet.rarity === 'SSR'
                    ? 'ring-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.55)]'
                    : pet.rarity === 'SR'
                    ? 'ring-purple-400 shadow-[0_0_24px_rgba(192,132,252,0.45)]'
                    : 'ring-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)]';

                return (
                  <div key={pet.id} className="relative flex flex-col items-center group">
                    {/* Speech Bubble */}
                    {showBubble && (
                      <div className="mb-3 max-w-[230px] px-3 py-2 rounded-xl bg-black/85 border border-cyan-500/50 text-[11px] text-cyan-100 text-center shadow-xl backdrop-blur-md animate-fade-in">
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
                          ? 'animate-float'
                          : 'animate-float-delayed'
                      }`}
                      title="Bấm để vuốt ve linh thú!"
                    >
                      <div
                        className={`w-28 h-28 rounded-full overflow-hidden ring-2 ${ringClass} transition-transform group-hover:scale-105 bg-black`}
                      >
                        <img
                          src={getPetArt(pet.name).src}
                          style={getPetArt(pet.name).filter ? { filter: getPetArt(pet.name).filter } : undefined}
                          alt={pet.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-rose-500/90 text-white text-xs flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition">
                        ❤️
                      </span>
                    </button>

                    {/* Nameplate on Terrace */}
                    <div className="mt-2.5 px-3 py-1 rounded-full bg-black/75 border border-white/10 backdrop-blur-md text-center">
                      <span className="text-xs font-bold text-white">{pet.name}</span>
                      <span className="text-[10px] text-amber-300 ml-1.5 font-mono">Lv.{pet.level}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-300 bg-black/60 px-4 py-2 rounded-xl border border-slate-700">
                Động phủ đang trống — hãy vào Tụ Bảo Bồn (Gacha) để triệu hồi Linh Thú!
              </p>
            )
          ) : profile.active_gus.length > 0 ? (
            profile.active_gus.map((gu, idx) => {
              const isHopping = hoppingId === gu.id;
              const showBubble = activeBubble?.id === gu.id;
              const ringClass =
                gu.rarity === 'SSR'
                  ? 'ring-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.55)]'
                  : 'ring-purple-400 shadow-[0_0_24px_rgba(192,132,252,0.5)]';

              return (
                <div key={gu.id} className="relative flex flex-col items-center group">
                  {showBubble && (
                    <div className="mb-3 max-w-[230px] px-3 py-2 rounded-xl bg-black/85 border border-purple-500/50 text-[11px] text-purple-100 text-center shadow-xl backdrop-blur-md">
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
                        ? 'animate-float'
                        : 'animate-float-delayed'
                    }`}
                  >
                    <div
                      className={`w-28 h-28 rounded-full overflow-hidden ring-2 ${ringClass} transition-transform group-hover:scale-105 bg-black`}
                    >
                      <img
                        src={getGuArt(gu.name).src}
                        style={getGuArt(gu.name).filter ? { filter: getGuArt(gu.name).filter } : undefined}
                        alt={gu.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </button>

                  <div className="mt-2.5 px-3 py-1 rounded-full bg-black/75 border border-white/10 backdrop-blur-md text-center">
                    <span className="text-xs font-bold text-white">{gu.name}</span>
                    <span className="text-[10px] text-purple-300 ml-1.5 font-mono">
                      Chuyển {gu.chuyen}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-xs text-slate-300 bg-black/60 px-4 py-2 rounded-xl border border-slate-700">
              Không Khiếu đang trống — hãy vào Tụ Bảo Bồn (Gacha) để thỉnh Cổ Trùng!
            </p>
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/* 2. CHI TIẾT & NUÔI DƯỠNG LINH THÚ / CỔ TRÙNG                     */}
      {/* ================================================================ */}
      {isNguThu ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {profile.active_pets.map((pet, idx) => (
            <div
              key={pet.id}
              className="rounded-2xl border border-cyan-500/20 bg-gradient-to-b from-[#0c1815] to-[#07100e] p-5 flex flex-col justify-between hover:border-cyan-500/40 transition shadow-lg"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border border-cyan-500/30 shrink-0 bg-black">
                    <img
                      src={getPetArt(pet.name).src}
                      style={getPetArt(pet.name).filter ? { filter: getPetArt(pet.name).filter } : undefined}
                      alt={pet.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wider bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                        Slot {idx + 1} • Hệ {pet.element}
                      </span>
                      {pet.rarity && (
                        <span
                          className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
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
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1">{pet.name}</h3>
                    <p className="text-xs text-amber-400 font-medium">
                      Cấp {pet.level} • {getPetTierName(pet.tier)}
                    </p>
                  </div>
                </div>

                {/* Combat Stats Grid */}
                <div className="grid grid-cols-2 gap-2 my-4 text-xs">
                  <div className="flex items-center gap-1.5 text-rose-300 bg-black/30 p-2 rounded-lg border border-rose-950/40">
                    <Heart className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>HP: {pet.hp}/{pet.max_hp}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-amber-300 bg-black/30 p-2 rounded-lg border border-amber-950/40">
                    <Sword className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Công: {pet.atk}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sky-300 bg-black/30 p-2 rounded-lg border border-sky-950/40">
                    <Shield className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>Thủ: {pet.def}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-300 bg-black/30 p-2 rounded-lg border border-emerald-950/40">
                    <Wind className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Tốc: {pet.spd}</span>
                  </div>
                </div>

                {/* Pet Skill & Passive Box */}
                {(() => {
                  const kit = getUnitSkillKit(pet.species || pet.name, 'NguThu', pet.skill_name);
                  return (
                    <div className="p-2.5 rounded-xl bg-black/45 border border-slate-800/90 text-[10px] mb-4 space-y-1.5">
                      <div>
                        <span className="text-purple-300 font-bold">✨ Tuyệt Kỹ ({kit.skillName}): </span>
                        <span className="text-slate-300">{kit.skillDesc}</span>
                      </div>
                      <div>
                        <span className="text-amber-300 font-bold">⚡ Đại Chiêu ({kit.ultName}): </span>
                        <span className="text-slate-300">{kit.ultDesc}</span>
                      </div>
                      <div className="pt-1 border-t border-slate-800/80">
                        <span className="text-emerald-300 font-bold">🌟 Nội Tại ({kit.passiveName}): </span>
                        <span className="text-slate-300">{kit.passiveDesc}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* EXP Bar & Feed Action */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Kinh Nghiệm (EXP):</span>
                  <span className="font-mono text-slate-300">{pet.exp} / {pet.max_exp}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-all rounded-full"
                    style={{ width: `${Math.min(100, (pet.exp / pet.max_exp) * 100)}%` }}
                  />
                </div>

                <button
                  onClick={() => handleFeedPet(idx)}
                  className="w-full mt-3 py-2 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-800 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <Utensils className="w-3.5 h-3.5 text-cyan-400" />
                  Cho Ăn Đan Dược (-20 Linh Thạch)
                </button>
              </div>
            </div>
          ))}

          {/* Locked Slot Card */}
          {Array.from({ length: Math.max(0, 3 - profile.active_pets.length) }).map((_, i) => (
            <div
              key={`locked-${i}`}
              className="rounded-2xl border border-dashed border-slate-800 bg-[#08100e]/40 p-6 flex flex-col items-center justify-center text-center min-h-[280px]"
            >
              <div className="w-12 h-12 rounded-full border border-slate-800 bg-slate-900/50 flex items-center justify-center mb-3 text-slate-600">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-slate-300">
                Slot Thú Thứ {profile.active_pets.length + i + 1}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1 max-w-[180px]">
                {profile.active_pets.length + i === 1
                  ? 'Mở khóa khi đột phá lên Trúc Cơ Kỳ'
                  : 'Mở khóa khi đột phá lên Kết Đan Kỳ'}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {profile.active_gus.map((gu, idx) => {
            const stock = getFoodStock(gu.favorite_food);
            const canEvolve = gu.current_food_eaten >= gu.food_needed_for_evolution;

            return (
              <div
                key={gu.id}
                className="rounded-2xl border border-purple-500/20 bg-gradient-to-b from-[#140c1e] to-[#0d0714] p-5 hover:border-purple-500/40 transition shadow-lg space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden border border-purple-500/40 shrink-0 bg-black">
                      <img
                        src={getGuArt(gu.name).src}
                        style={getGuArt(gu.name).filter ? { filter: getGuArt(gu.name).filter } : undefined}
                        alt={gu.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded border text-purple-300 bg-purple-950 border-purple-800">
                        Chuyển {gu.chuyen} • {gu.role}
                      </span>
                      <h3 className="text-sm font-bold text-white mt-1">{gu.name}</h3>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-yellow-400">
                    +{gu.atk_bonus * 3 + gu.def_bonus * 2 + gu.hp_bonus / 2} CP
                  </span>
                </div>

                {/* Gu Skill & Passive Box */}
                {(() => {
                  const kit = getUnitSkillKit(gu.name, 'CoSu', gu.skill_name);
                  return (
                    <div className="p-2.5 rounded-xl bg-black/45 border border-purple-900/50 text-[10px] space-y-1.5">
                      <div>
                        <span className="text-purple-300 font-bold">✨ Tuyệt Kỹ ({kit.skillName}): </span>
                        <span className="text-slate-300">{kit.skillDesc}</span>
                      </div>
                      <div>
                        <span className="text-amber-300 font-bold">⚡ Đại Chiêu ({kit.ultName}): </span>
                        <span className="text-slate-300">{kit.ultDesc}</span>
                      </div>
                      <div className="pt-1 border-t border-purple-950/80">
                        <span className="text-emerald-300 font-bold">🌟 Nội Tại ({kit.passiveName}): </span>
                        <span className="text-slate-300">{kit.passiveDesc}</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Food Progress */}
                <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Thức ăn yêu thích:</span>
                    <span className="font-semibold text-emerald-300">
                      {getFoodDisplayName(gu.favorite_food)}
                    </span>
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Đã ăn:</span>
                    <span className="font-mono text-amber-300 font-semibold">
                      {gu.current_food_eaten} / {gu.food_needed_for_evolution} phần
                    </span>
                  </div>

                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all rounded-full"
                      style={{
                        width: `${Math.min(100, (gu.current_food_eaten / gu.food_needed_for_evolution) * 100)}%`,
                      }}
                    />
                  </div>

                  <div className="text-[11px] text-slate-400 flex justify-between pt-1">
                    <span>Số lượng còn trong kho:</span>
                    <span className="font-semibold text-white">{stock} cái</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => handleFeedGu(idx)}
                    className="flex-1 py-2 px-3 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition"
                  >
                    <Utensils className="w-3.5 h-3.5 text-emerald-400" />
                    Cho Ăn (1 Cái)
                  </button>

                  {canEvolve && (
                    <button
                      onClick={() => handleEvolveGu(idx)}
                      className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20 animate-pulse transition"
                    >
                      <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                      TIẾN HÓA CỔ!
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
