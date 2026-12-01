import React, { useEffect, useState } from 'react';
import { PlayerProfile, LinhThu, CoTrung, GuFavoriteFood } from '../types';
import { Utensils, Shield, Sword, Heart, Wind, Lock, PlusCircle, Sparkles, Home, ArrowLeft, ArrowRight, Repeat, Flame, Eye, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { getSanctuaryBg, getPetArt, getGuArt, getCompanionDialogue } from '../utils/petAssets';
import {
  getUnitSkillKit,
  resolveAllTeamCombos,
  GU_COMBO_RECIPES,
  resolvePetGuardianBonds,
  getUnitFiveElement,
  FIVE_ELEMENT_META,
} from '../data/combatSkills';
import { AnimatedUnitSprite } from './AnimatedUnitSprite';
import { modifyBreakthroughItem } from '../data/realmSystem';

interface CompanionViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

export const CompanionView: React.FC<CompanionViewProps> = ({ profile, setProfile, addToast }) => {
  const [activeBubble, setActiveBubble] = useState<{ id: string; text: string } | null>(null);
  const [hoppingId, setHoppingId] = useState<string | null>(null);
  const [inspectTarget, setInspectTarget] = useState<
    { kind: 'pet'; pet: LinhThu } | { kind: 'gu'; gu: CoTrung } | null
  >(null);

  // Tự động chuẩn hóa nếu bản lưu cũ có > 3 đơn vị xuất chiến -> chuyển con thừa (trận 4+) vào Kho để dễ đổi vào 3 Trận Vị!
  useEffect(() => {
    if (profile.active_pets.length > 3 || profile.active_gus.length > 3) {
      setProfile((prev) => {
        const extraPets = prev.active_pets.slice(3);
        const extraGus = prev.active_gus.slice(3);
        return {
          ...prev,
          active_pets: prev.active_pets.slice(0, 3),
          pet_storage: [...extraPets, ...(prev.pet_storage || [])],
          active_gus: prev.active_gus.slice(0, 3),
          gu_storage: [...extraGus, ...(prev.gu_storage || [])],
        };
      });
    }
  }, [profile.active_pets.length, profile.active_gus.length, setProfile]);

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

  const petFoodBag = profile.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };

  const PET_FOOD_ITEMS = [
    { key: 'linh_thu_dan' as const, label: '💊 Linh Thú Đan', exp: 65, accent: 'border-cyan-500/45 bg-cyan-950/50 text-cyan-200 hover:bg-cyan-900/60' },
    { key: 'chu_qua' as const, label: '🍑 Chu Quả', exp: 120, accent: 'border-amber-500/45 bg-amber-950/50 text-amber-200 hover:bg-amber-900/60' },
    { key: 'huyet_nhuc' as const, label: '🍖 Huyết Nhục', exp: 200, accent: 'border-rose-500/45 bg-rose-950/50 text-rose-200 hover:bg-rose-900/60' },
  ];

  // Cho linh thú ăn bằng 3 loại Thức Ăn Linh Thú (không ăn Linh Thạch nữa!)
  const handleFeedPet = (index: number, foodKey: 'linh_thu_dan' | 'chu_qua' | 'huyet_nhuc') => {
    const foodCfg = PET_FOOD_ITEMS.find((f) => f.key === foodKey)!;
    const stock = petFoodBag[foodKey] || 0;
    if (stock <= 0) {
      addToast(`⚠️ Hết ${foodCfg.label}! Hãy Vượt Ải Cốt Truyện hoặc Bế Quan Pomodoro để kiếm thêm thức ăn Linh Thú!`);
      return;
    }

    setProfile((prev) => {
      const curBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
      const updated = {
        ...prev,
        pet_food_bag: {
          ...curBag,
          [foodKey]: Math.max(0, (curBag[foodKey] || 0) - 1),
        },
      };
      const pets = [...prev.active_pets];
      const pet = { ...pets[index] };
      pet.exp += foodCfg.exp;
      let leveled = false;
      while (pet.exp >= pet.max_exp) {
        pet.exp -= pet.max_exp;
        pet.level += 1;
        pet.max_exp = Math.floor(pet.max_exp * 1.25);
        pet.max_hp += 20;
        pet.hp = pet.max_hp;
        pet.atk += 6;
        pet.def += 4;
        pet.spd += 2;
        leveled = true;
      }

      if (pet.level >= 35) pet.tier = 'HoaHinh';
      else if (pet.level >= 20) pet.tier = 'TruongThanh';
      else if (pet.level >= 10) pet.tier = 'ThieuNien';

      if (leveled) {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        addToast(`🎉 [${pet.name}] ăn ${foodCfg.label} đã thăng lên Cấp ${pet.level}!`);
      } else {
        addToast(`${foodCfg.label} Đã cho [${pet.name}] ăn (+${foodCfg.exp} EXP)!`);
      }
      pets[index] = pet;
      updated.active_pets = pets;
      setHoppingId(pet.id);
      setTimeout(() => setHoppingId(null), 600);
      return updated;
    });
  };

  // TIẾN HÓA 3 BẬC CHO LINH THÚ (Bậc 1 Nguyên Bản -> Bậc 2 Giác Tỉnh -> Bậc 3 Thần Hóa)
  const handleAscendPetEvolution = (index: number) => {
    const pet = profile.active_pets[index];
    if (!pet) return;
    const stage = pet.evolution_stage || 0;
    if (stage >= 2) {
      addToast(`👑 [${pet.name}] đã đạt Tiến Hóa Bậc 3 (Thần Hóa Tối Thượng)!`);
      return;
    }

    const reqLevel = stage === 0 ? 12 : 25;
    const thuHon = profile.breakthrough_items?.thu_hon_tinh_thach || 0;
    const tayTuy = profile.breakthrough_items?.tay_tuy_linh_dich || 0;
    const thanHuyet = profile.breakthrough_items?.thai_co_than_huyet || 0;

    if (pet.level < reqLevel) {
      addToast(`⚠️ Tiến hóa Bậc ${stage + 2} yêu cầu [${pet.name}] đạt Cấp ${reqLevel} (hiện Cấp ${pet.level})!`);
      return;
    }

    if (stage === 0) {
      if (petFoodBag.linh_thu_dan < 3 || tayTuy < 2 || thuHon < 1) {
        addToast('⚠️ Cần: 3 💊 Linh Thú Đan + 2 🌿 Tẩy Tủy Linh Dịch + 1 🔥 Thú Hồn Tinh Thạch (Luyện trong Túi Đồ)!');
        return;
      }
    } else {
      if (petFoodBag.huyet_nhuc < 3 || thuHon < 2 || thanHuyet < 1) {
        addToast('⚠️ Cần: 3 🍖 Yêu Vương Huyết Nhục + 2 🔥 Thú Hồn Tinh Thạch + 1 👑 Thái Cổ Thần Huyết (Luyện trong Túi Đồ)!');
        return;
      }
    }

    confetti({ particleCount: 190, spread: 105, origin: { y: 0.45 } });
    setProfile((prev) => {
      let next = { ...prev };
      const curBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
      if (stage === 0) {
        next.pet_food_bag = { ...curBag, linh_thu_dan: Math.max(0, curBag.linh_thu_dan - 3) };
        next = modifyBreakthroughItem(next, 'tay_tuy_linh_dich', -2);
        next = modifyBreakthroughItem(next, 'thu_hon_tinh_thach', -1);
      } else {
        next.pet_food_bag = { ...curBag, huyet_nhuc: Math.max(0, curBag.huyet_nhuc - 3) };
        next = modifyBreakthroughItem(next, 'thu_hon_tinh_thach', -2);
        next = modifyBreakthroughItem(next, 'thai_co_than_huyet', -1);
      }

      const pets = [...next.active_pets];
      const p = { ...pets[index] };
      const multHpAtk = stage === 0 ? 1.35 : 1.55;
      const multDef = stage === 0 ? 1.3 : 1.45;
      const baseName = p.name.replace(/\s*\[(Giác Tỉnh|Thần Hóa)\]/g, '').trim();
      p.evolution_stage = (stage + 1) as 1 | 2;
      p.name = `${baseName} [${stage === 0 ? 'Giác Tỉnh' : 'Thần Hóa'}]`;
      p.max_hp = Math.round(p.max_hp * multHpAtk);
      p.hp = p.max_hp;
      p.atk = Math.round(p.atk * multHpAtk);
      p.def = Math.round(p.def * multDef);
      p.spd += stage === 0 ? 6 : 10;
      if (stage === 1) p.tier = 'HoaHinh';
      pets[index] = p;
      next.active_pets = pets;
      return next;
    });
    addToast(
      `👑 TIẾN HÓA BẬC ${stage + 2} THÀNH CÔNG! [${pet.name}] đã lột xác thành ${stage === 0 ? 'GIÁC TỈNH (+35% Chỉ Số)' : 'THẦN HÓA TỐI THƯỢNG (+55% Chỉ Số)'}!`
    );
  };

  // TIẾN HÓA 3 BẬC CHO CỔ TRÙNG (Bậc 1 Nguyên Bản -> Bậc 2 Cổ Vương -> Bậc 3 Tiên Cổ)
  const handleAscendGuEvolution = (index: number) => {
    const gu = profile.active_gus[index];
    if (!gu) return;
    const stage = gu.evolution_stage || 0;
    if (stage >= 2) {
      addToast(`👑 [${gu.name}] đã đạt Tiến Hóa Bậc 3 (Tiên Cổ Thăng Hoa Tối Thượng)!`);
      return;
    }

    const reqChuyen = stage === 0 ? 3 : 6;
    const coNguyen = profile.breakthrough_items?.co_nguyen_ket_tinh || 0;
    const huyetChau = profile.breakthrough_items?.huyet_tinh_ma_chau || 0;
    const daoNgan = profile.breakthrough_items?.tien_co_dao_ngan || 0;

    if (gu.chuyen < reqChuyen) {
      addToast(`⚠️ Tiến hóa Bậc ${stage + 2} yêu cầu [${gu.name}] đạt Chuyển ${reqChuyen} (hiện Chuyển ${gu.chuyen})!`);
      return;
    }

    if (stage === 0) {
      if (profile.inventory.food_thien_nien_doc < 3 || huyetChau < 2 || coNguyen < 1) {
        addToast('⚠️ Cần: 3 ☠️ Thiên Niên Độc Thảo + 2 🩸 Huyết Tinh Ma Châu + 1 🔮 Cổ Nguyên Kết Tinh (Luyện trong Túi Đồ)!');
        return;
      }
    } else {
      if (profile.inventory.food_lac_phach < 3 || coNguyen < 2 || daoNgan < 1) {
        addToast('⚠️ Cần: 3 💧 Lạc Phách Sơn Tuyền + 2 🔮 Cổ Nguyên Kết Tinh + 1 👑 Tiên Cổ Đạo Ngân (Luyện trong Túi Đồ)!');
        return;
      }
    }

    confetti({ particleCount: 190, spread: 105, origin: { y: 0.45 } });
    setProfile((prev) => {
      let next = { ...prev };
      const inv = { ...prev.inventory };
      if (stage === 0) {
        inv.food_thien_nien_doc = Math.max(0, inv.food_thien_nien_doc - 3);
        next.inventory = inv;
        next = modifyBreakthroughItem(next, 'huyet_tinh_ma_chau', -2);
        next = modifyBreakthroughItem(next, 'co_nguyen_ket_tinh', -1);
      } else {
        inv.food_lac_phach = Math.max(0, inv.food_lac_phach - 3);
        next.inventory = inv;
        next = modifyBreakthroughItem(next, 'co_nguyen_ket_tinh', -2);
        next = modifyBreakthroughItem(next, 'tien_co_dao_ngan', -1);
      }

      const gus = [...next.active_gus];
      const g = { ...gus[index] };
      const multAtkHp = stage === 0 ? 1.35 : 1.55;
      const multDef = stage === 0 ? 1.3 : 1.45;
      const baseName = g.name.replace(/\s*\[(Cổ Vương|Tiên Cổ)\]/g, '').trim();
      g.evolution_stage = (stage + 1) as 1 | 2;
      g.name = `${baseName} [${stage === 0 ? 'Cổ Vương' : 'Tiên Cổ'}]`;
      g.hp_bonus = Math.round(g.hp_bonus * multAtkHp);
      g.atk_bonus = Math.round(g.atk_bonus * multAtkHp);
      g.def_bonus = Math.round(g.def_bonus * multDef);
      g.spd_bonus += stage === 0 ? 6 : 10;
      gus[index] = g;
      next.active_gus = gus;
      return next;
    });
    addToast(
      `👑 TIẾN HÓA BẬC ${stage + 2} THÀNH CÔNG! [${gu.name}] đã lột xác thành ${stage === 0 ? 'CỔ VƯƠNG (+35% Chỉ Số)' : 'TIÊN CỔ THĂNG HOA (+55% Chỉ Số)'}!`
    );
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

  const GU_SUB_STAGES = ['Sơ Giai', 'Trung Giai', 'Cao Giai', 'Đỉnh Phong', 'Đại Viên Mãn'];

  const normalizeBaseUnitName = (name: string): string =>
    name
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s*\[[^\]]*\]/g, '')
      .trim()
      .toLowerCase();

  const formatQualityLabel = (rarity?: 'R' | 'SR' | 'SSR', plus?: number): string => {
    const r = rarity || 'R';
    const p = plus || 0;
    return `${r}${'+'.repeat(Math.max(0, Math.min(3, p)))}`;
  };

  const advanceQuality = (
    rarity?: 'R' | 'SR' | 'SSR',
    plus?: number
  ): { nextRarity: 'R' | 'SR' | 'SSR'; nextPlus: number; tieredUp: boolean; isMax: boolean } => {
    const r = rarity || 'R';
    const p = plus || 0;
    if (r === 'SSR' && p >= 3) return { nextRarity: 'SSR', nextPlus: 3, tieredUp: false, isMax: true };
    if (p < 3) return { nextRarity: r, nextPlus: p + 1, tieredUp: false, isMax: false };
    // p === 3 -> Thăng hẳn lên bậc Phẩm Chất tiếp theo (R+++ -> SR, SR+++ -> SSR)!
    if (r === 'R') return { nextRarity: 'SR', nextPlus: 0, tieredUp: true, isMax: false };
    return { nextRarity: 'SSR', nextPlus: 0, tieredUp: true, isMax: false };
  };

  // HỢP NHẤT CỔ TRÙNG TRÙNG NHAU TĂNG TƯ CHẤT (R/SR+ -> SR++ -> SR+++ -> SSR)
  const handleFuseDuplicateGu = (activeIdx: number) => {
    const gu = profile.active_gus[activeIdx];
    if (!gu) return;
    const step = advanceQuality(gu.rarity, gu.quality_plus);
    if (step.isMax) {
      addToast(`👑 [${gu.name}] đã đạt phẩm chất tối thượng SSR+++!`);
      return;
    }

    const baseKey = normalizeBaseUnitName(gu.name);
    const storage = profile.gu_storage || [];
    const dupIdx = storage.findIndex((s) => normalizeBaseUnitName(s.name) === baseKey);
    if (dupIdx < 0) {
      addToast(`⚠️ Không có bản sao [${gu.name}] trong Kho để hợp nhất! Hãy quay Tụ Bảo Bồn để tìm thêm bản sao.`);
      return;
    }

    confetti({ particleCount: step.tieredUp ? 180 : 90, spread: step.tieredUp ? 100 : 70, origin: { y: 0.5 } });
    const mult = step.tieredUp ? 1.2 : 1.12;

    setProfile((prev) => {
      const nextStorage = [...(prev.gu_storage || [])];
      const idxToRemove = nextStorage.findIndex((s) => normalizeBaseUnitName(s.name) === baseKey);
      if (idxToRemove < 0) return prev;
      nextStorage.splice(idxToRemove, 1);

      const nextActive = [...prev.active_gus];
      const g = { ...nextActive[activeIdx] };
      g.rarity = step.nextRarity;
      g.quality_plus = step.nextPlus;
      g.hp_bonus = Math.round(g.hp_bonus * mult) + 12;
      g.atk_bonus = Math.round(g.atk_bonus * mult) + 6;
      g.def_bonus = Math.round(g.def_bonus * mult) + 5;
      g.spd_bonus += 2;
      nextActive[activeIdx] = g;
      return { ...prev, active_gus: nextActive, gu_storage: nextStorage };
    });

    const newBadge = formatQualityLabel(step.nextRarity, step.nextPlus);
    addToast(
      step.tieredUp
        ? `🌟 ĐỘT PHÁ TƯ CHẤT! Hợp nhất [${gu.name}] thăng cấp lên [${newBadge}] (+20% Toàn Chỉ Số Cơ Bản)!`
        : `✨ Hợp nhất bản sao thành công! [${gu.name}] tăng tư chất lên [${newBadge}] (+12% Chỉ Số Cơ Bản)!`
    );
  };

  // HỢP NHẤT LINH THÚ TRÙNG NHAU TĂNG TƯ CHẤT (R/SR+ -> SR++ -> SR+++ -> SSR)
  const handleFuseDuplicatePet = (activeIdx: number) => {
    const pet = profile.active_pets[activeIdx];
    if (!pet) return;
    const step = advanceQuality(pet.rarity, pet.quality_plus);
    if (step.isMax) {
      addToast(`👑 [${pet.name}] đã đạt phẩm chất tối thượng SSR+++!`);
      return;
    }

    const baseKey = normalizeBaseUnitName(pet.species || pet.name);
    const storage = profile.pet_storage || [];
    const dupIdx = storage.findIndex(
      (s) => normalizeBaseUnitName(s.species || s.name) === baseKey
    );
    if (dupIdx < 0) {
      addToast(`⚠️ Không có bản sao [${pet.species || pet.name}] trong Kho để hợp nhất!`);
      return;
    }

    confetti({ particleCount: step.tieredUp ? 180 : 90, spread: step.tieredUp ? 100 : 70, origin: { y: 0.5 } });
    const mult = step.tieredUp ? 1.2 : 1.12;

    setProfile((prev) => {
      const nextStorage = [...(prev.pet_storage || [])];
      const idxToRemove = nextStorage.findIndex(
        (s) => normalizeBaseUnitName(s.species || s.name) === baseKey
      );
      if (idxToRemove < 0) return prev;
      nextStorage.splice(idxToRemove, 1);

      const nextActive = [...prev.active_pets];
      const p = { ...nextActive[activeIdx] };
      p.rarity = step.nextRarity;
      p.quality_plus = step.nextPlus;
      p.max_hp = Math.round(p.max_hp * mult) + 15;
      p.hp = p.max_hp;
      p.atk = Math.round(p.atk * mult) + 6;
      p.def = Math.round(p.def * mult) + 5;
      p.spd += 2;
      nextActive[activeIdx] = p;
      return { ...prev, active_pets: nextActive, pet_storage: nextStorage };
    });

    const newBadge = formatQualityLabel(step.nextRarity, step.nextPlus);
    addToast(
      step.tieredUp
        ? `🌟 ĐỘT PHÁ TƯ CHẤT! Hợp nhất [${pet.name}] thăng cấp lên [${newBadge}] (+20% Toàn Chỉ Số Cơ Bản)!`
        : `✨ Hợp nhất bản sao thành công! [${pet.name}] tăng tư chất lên [${newBadge}] (+12% Chỉ Số Cơ Bản)!`
    );
  };

  // CỔ SƯ: Tăng Tiểu Giai (Sơ -> Trung -> Cao -> Đỉnh Phong -> Đại Viên Mãn) rồi mới Đột Phá Lên Chuyển Mới!
  const handleEvolveGu = (index: number) => {
    const gu = profile.active_gus[index];
    if (gu.current_food_eaten < gu.food_needed_for_evolution) {
      addToast(`⚠️ Chưa ăn đủ thức ăn yêu thích (${gu.current_food_eaten}/${gu.food_needed_for_evolution})!`);
      return;
    }

    const curSub = gu.sub_stage || 0;
    const isChuyenBreakthrough = curSub >= 4;
    confetti({ particleCount: isChuyenBreakthrough ? 150 : 75, spread: isChuyenBreakthrough ? 90 : 60, origin: { y: 0.5 } });

    setProfile((prev) => {
      const gus = [...prev.active_gus];
      const g = { ...gus[index] };
      g.current_food_eaten = 0;

      if (isChuyenBreakthrough) {
        // Từ Đại Viên Mãn đột phá lên Chuyển tiếp theo!
        g.chuyen += 1;
        g.sub_stage = 0;
        g.food_needed_for_evolution = Math.floor(g.food_needed_for_evolution * 1.45) + 3;

        if (g.name.includes('Nguyệt Quang') && g.chuyen === 2) {
          g.name = 'Nguyệt Mang Cổ (Nhị Chuyển)';
        } else if (g.name.includes('Thiết Bì') && g.chuyen === 2) {
          g.name = 'Đồng Cốt Cổ (Nhị Chuyển)';
        } else {
          const cleanName = g.name.replace(/\s*\([^)]*\)/g, '').trim();
          g.name = `${cleanName} (Chuyển ${g.chuyen})`;
        }
        g.atk_bonus += 32;
        g.def_bonus += 24;
        g.hp_bonus += 68;
        addToast(`🔥 ĐẠI ĐỘT PHÁ CỔ TRÙNG! [${g.name}] đã phá kén lên Chuyển ${g.chuyen} (Sơ Giai)!`);
      } else {
        // Tăng tiểu giai đoạn: Sơ Giai -> Trung Giai -> Cao Giai -> Đỉnh Phong -> Đại Viên Mãn
        g.sub_stage = curSub + 1;
        g.food_needed_for_evolution += 2;
        g.atk_bonus += 10;
        g.def_bonus += 8;
        g.hp_bonus += 22;
        addToast(
          `⚡ [${g.name}] đã tăng lên Chuyển ${g.chuyen} • ${GU_SUB_STAGES[g.sub_stage]}!`
        );
      }

      gus[index] = g;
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
  const [swapSlotIdx, setSwapSlotIdx] = useState<number | null>(null);

  const FORMATION_SLOTS = [
    { idx: 0, title: 'Tiền Phong', bonus: '+15% DEF • Hút 55% Đòn', color: 'border-cyan-500/45 bg-cyan-950/25 text-cyan-200' },
    { idx: 1, title: 'Trung Quân', bonus: '+10% ATK • Chủ Lực', color: 'border-amber-500/45 bg-amber-950/25 text-amber-200' },
    { idx: 2, title: 'Hậu Vệ', bonus: '+15% Bạo Kích • Hỗ Trợ', color: 'border-purple-500/45 bg-purple-950/25 text-purple-200' },
  ];

  const activeUnitNames = isNguThu
    ? profile.active_pets.slice(0, 3).map((p) => p.name || p.species)
    : profile.active_gus.slice(0, 3).map((g) => g.name);
  const activeCombos = resolveAllTeamCombos(activeUnitNames, profile.faction);
  const activePetBonds = isNguThu ? resolvePetGuardianBonds(activeUnitNames) : [];
  const [showComboCodex, setShowComboCodex] = useState(false);

  const handleMoveSlot = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (isNguThu) {
      if (target < 0 || target >= profile.active_pets.length) return;
      setProfile((prev) => {
        const list = [...prev.active_pets];
        [list[idx], list[target]] = [list[target], list[idx]];
        return { ...prev, active_pets: list };
      });
      addToast(`⚔️ Đã đổi vị trí trận hình: ${FORMATION_SLOTS[target]?.title || `Trận ${target + 1}`}!`);
    } else {
      if (target < 0 || target >= profile.active_gus.length) return;
      setProfile((prev) => {
        const list = [...prev.active_gus];
        [list[idx], list[target]] = [list[target], list[idx]];
        return { ...prev, active_gus: list };
      });
      addToast(`⚔️ Đã đổi vị trí trận hình: ${FORMATION_SLOTS[target]?.title || `Trận ${target + 1}`}!`);
    }
  };

  const handleSwapFromStorage = (slotIdx: number, storageIdx: number) => {
    if (isNguThu) {
      setProfile((prev) => {
        const active = [...prev.active_pets];
        const storage = [...(prev.pet_storage || [])];
        const chosen = storage[storageIdx];
        if (!chosen) return prev;
        if (slotIdx < active.length) {
          const old = active[slotIdx];
          active[slotIdx] = chosen;
          storage[storageIdx] = old;
        } else {
          active.push(chosen);
          storage.splice(storageIdx, 1);
        }
        return { ...prev, active_pets: active, pet_storage: storage };
      });
      addToast(`🔄 Đã đưa Linh Thú vào vị trí ${FORMATION_SLOTS[slotIdx]?.title || slotIdx + 1}!`);
    } else {
      setProfile((prev) => {
        const active = [...prev.active_gus];
        const storage = [...(prev.gu_storage || [])];
        const chosen = storage[storageIdx];
        if (!chosen) return prev;
        if (slotIdx < active.length) {
          const old = active[slotIdx];
          active[slotIdx] = chosen;
          storage[storageIdx] = old;
        } else {
          active.push(chosen);
          storage.splice(storageIdx, 1);
        }
        return { ...prev, active_gus: active, gu_storage: storage };
      });
      addToast(`🔄 Đã đưa Cổ Trùng vào vị trí ${FORMATION_SLOTS[slotIdx]?.title || slotIdx + 1}!`);
    }
    setSwapSlotIdx(null);
  };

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
              profile.active_pets.map((pet) => {
                const isHopping = hoppingId === pet.id;
                const showBubble = activeBubble?.id === pet.id;

                return (
                  <div key={pet.id} className="relative flex flex-col items-center group">
                    {/* Speech Bubble */}
                    {showBubble && (
                      <div className="mb-3 max-w-[230px] px-3 py-2 rounded-xl bg-black/85 border border-cyan-500/50 text-[11px] text-cyan-100 text-center shadow-xl backdrop-blur-md animate-fade-in">
                        {activeBubble.text}
                      </div>
                    )}

                    {/* Clickable Animated Pet Sprite */}
                    <button
                      type="button"
                      onClick={() => handleInteract(pet.id, pet.name)}
                      className={`relative cursor-pointer focus:outline-none ${
                        isHopping ? 'animate-pet-hop' : ''
                      }`}
                      title="Bấm để vuốt ve linh thú!"
                    >
                      <AnimatedUnitSprite
                        name={pet.name}
                        artSrc={getPetArt(pet.name).src}
                        artFilter={getPetArt(pet.name).filter}
                        element={getUnitFiveElement(pet.name, 'NguThu')}
                        size="md"
                        evolutionStage={pet.evolution_stage || 0}
                      />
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
            profile.active_gus.map((gu) => {
              const isHopping = hoppingId === gu.id;
              const showBubble = activeBubble?.id === gu.id;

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
                      isHopping ? 'animate-pet-hop' : ''
                    }`}
                  >
                    <AnimatedUnitSprite
                      name={gu.name}
                      artSrc={getGuArt(gu.name).src}
                      artFilter={getGuArt(gu.name).filter}
                      element={getUnitFiveElement(gu.name, 'CoSu')}
                      size="md"
                      evolutionStage={gu.evolution_stage || 0}
                    />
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
      {/* 1.5. QUẢN LÝ ĐỘI HÌNH 3 TRẬN VỊ & NGŨ HÀNH TƯƠNG KHẮC            */}
      {/* ================================================================ */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#0b1714] via-[#081110] to-[#0a0f14] p-4 space-y-3 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-amber-200 flex items-center gap-2">
              ⚔️ Quản Lý Đội Hình 3 Trận Vị (Isometric Battle)
            </h3>
            <p className="text-[11px] text-slate-400">
              Sắp xếp thứ tự Tiền Phong / Trung Quân / Hậu Vệ để tối ưu giáp, sát thương & kích hoạt Ngũ Hành tương khắc (Kim ➔ Mộc ➔ Thổ ➔ Thủy ➔ Hỏa ➔ Kim).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeCombos.map((c) => (
              <div
                key={c.name}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-950/70 border border-amber-400/50 text-[11px] text-amber-200 font-bold"
              >
                <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                {c.name}
              </div>
            ))}
            {!isNguThu && (
              <button
                type="button"
                onClick={() => setShowComboCodex((v) => !v)}
                className="px-2.5 py-1 rounded-xl bg-purple-950/70 hover:bg-purple-900 border border-purple-400/50 text-[11px] text-purple-200 font-bold transition"
              >
                📜 {showComboCodex ? 'Ẩn Bách Khoa Sát Chiêu ▲' : `Xem Toàn Bộ ${GU_COMBO_RECIPES.length} Sát Chiêu Cổ Trùng ▼`}
              </button>
            )}
          </div>
        </div>

        {/* Bách Khoa 14 Sát Chiêu Hợp Kích Cổ Trùng (Cặp 2 & Bộ 3 Con) */}
        {!isNguThu && showComboCodex && (
          <div className="rounded-xl border border-purple-500/35 bg-black/55 p-3 space-y-2 max-h-60 overflow-y-auto">
            <div className="text-[11px] font-black text-purple-200">
              📜 Bách Khoa {GU_COMBO_RECIPES.length} Sát Chiêu Hợp Kích Cổ Sư (Đưa đủ cặp 2 hoặc bộ 3 Cổ Trùng vào 3 Trận Vị để kích hoạt cùng lúc!)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {GU_COMBO_RECIPES.map((r) => {
                const isUnlocked = activeCombos.some((ac) => ac.name === r.move.name);
                return (
                  <div
                    key={r.id}
                    className={`p-2 rounded-lg border text-[10px] ${
                      isUnlocked
                        ? 'border-amber-400/70 bg-amber-950/35 text-amber-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-bold">
                      <span className={isUnlocked ? 'text-amber-300' : 'text-purple-200'}>
                        [{r.tier}] {r.move.name}
                      </span>
                      {isUnlocked && <span className="text-emerald-400 shrink-0">✅ Đang bật</span>}
                    </div>
                    <div className="text-[9px] text-cyan-300 mt-0.5">Cần: {r.requires}</div>
                    <div className="text-[9px] text-slate-400 mt-0.5">{r.move.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Hiển thị Liên Kết Hộ Mệnh Linh Thú (Buff chỉ số & kỹ năng cá nhân) */}
        {isNguThu && activePetBonds.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {activePetBonds.map((bond) => (
              <div
                key={bond.id}
                className="rounded-xl border border-emerald-400/45 bg-emerald-950/30 px-3 py-2 flex items-start gap-2.5"
              >
                <span className="text-lg leading-none mt-0.5">{bond.icon}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-black text-emerald-200">{bond.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/50 text-amber-300">
                      {bond.statSummary}
                    </span>
                  </div>
                  <p className="text-[10px] text-emerald-100/85 mt-0.5">{bond.skillUpgradeText}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FORMATION_SLOTS.map((slot) => {
            const unit = isNguThu ? profile.active_pets[slot.idx] : profile.active_gus[slot.idx];
            const el = unit ? getUnitFiveElement(unit.name, profile.faction) : null;
            const elMeta = el ? FIVE_ELEMENT_META[el] : null;
            const totalActive = isNguThu ? profile.active_pets.length : profile.active_gus.length;
            const storageCount = isNguThu ? (profile.pet_storage || []).length : (profile.gu_storage || []).length;

            return (
              <div
                key={slot.idx}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${slot.color}`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-black uppercase tracking-wider">
                    Trận {slot.idx + 1}: {slot.title}
                  </span>
                  <span className="text-[10px] opacity-85 font-mono">{slot.bonus}</span>
                </div>

                {unit ? (
                  <div className="flex items-center gap-2.5 bg-black/45 p-2 rounded-lg border border-white/10">
                    <div className="w-11 h-11 rounded-lg overflow-hidden border border-white/20 shrink-0 bg-black">
                      <img
                        src={(isNguThu ? getPetArt(unit.name) : getGuArt(unit.name)).src}
                        alt={unit.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white truncate">{unit.name}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {elMeta && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${elMeta.badgeClass}`}>
                            {elMeta.icon} Hệ {elMeta.label}
                          </span>
                        )}
                        <span className="text-[9px] text-amber-300 font-mono">{unit.rarity}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-[60px] rounded-lg border border-dashed border-white/20 bg-black/30 flex items-center justify-center text-[11px] text-slate-400">
                    Ô Trận Trống
                  </div>
                )}

                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={!unit || slot.idx === 0}
                      onClick={() => handleMoveSlot(slot.idx, -1)}
                      className="p-1.5 rounded-lg bg-black/50 hover:bg-black/80 border border-white/15 disabled:opacity-30 transition"
                      title="Đổi sang trái"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!unit || slot.idx >= totalActive - 1}
                      onClick={() => handleMoveSlot(slot.idx, 1)}
                      className="p-1.5 rounded-lg bg-black/50 hover:bg-black/80 border border-white/15 disabled:opacity-30 transition"
                      title="Đổi sang phải"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={storageCount === 0}
                    onClick={() => setSwapSlotIdx(swapSlotIdx === slot.idx ? null : slot.idx)}
                    className="px-2.5 py-1 rounded-lg bg-black/60 hover:bg-amber-500/25 border border-white/20 text-[10px] font-bold flex items-center gap-1 disabled:opacity-35 transition"
                  >
                    <Repeat className="w-3 h-3" />
                    Đổi từ Kho ({storageCount})
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Ngăn chọn từ Kho Lưu Trữ */}
        {swapSlotIdx !== null && (
          <div className="rounded-xl border border-amber-400/40 bg-black/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-200">
                Chọn {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} từ Kho đưa vào {FORMATION_SLOTS[swapSlotIdx]?.title}:
              </span>
              <button
                type="button"
                onClick={() => setSwapSlotIdx(null)}
                className="text-[11px] text-slate-400 hover:text-white"
              >
                Đóng ✕
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto">
              {(isNguThu ? profile.pet_storage || [] : profile.gu_storage || []).map((item, sIdx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwapFromStorage(swapSlotIdx, sIdx)}
                  className="p-2 rounded-lg bg-slate-900/90 hover:bg-amber-950/60 border border-white/10 hover:border-amber-400/50 text-left flex items-center gap-2 transition"
                >
                  <img
                    src={(isNguThu ? getPetArt(item.name) : getGuArt(item.name)).src}
                    alt={item.name}
                    className="w-8 h-8 rounded object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-white truncate">{item.name}</div>
                    <div className="text-[9px] text-amber-300 font-mono">{item.rarity}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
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
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold text-cyan-300">
                      Trận {idx + 1} • {formatQualityLabel(pet.rarity, pet.quality_plus)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(() => {
                        const baseKey = normalizeBaseUnitName(pet.species || pet.name);
                        const dupCount = (profile.pet_storage || []).filter(
                          (s) => normalizeBaseUnitName(s.species || s.name) === baseKey
                        ).length;
                        if (dupCount <= 0) return null;
                        const nextQ = advanceQuality(pet.rarity, pet.quality_plus);
                        if (nextQ.isMax) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => handleFuseDuplicatePet(idx)}
                            className="px-2 py-0.5 rounded-lg bg-amber-500/25 hover:bg-amber-500/45 border border-amber-400/60 text-amber-200 text-[10px] font-black transition animate-pulse"
                            title={`Hợp nhất 1 bản sao trong kho để tăng lên ${formatQualityLabel(nextQ.nextRarity, nextQ.nextPlus)}`}
                          >
                            ✨ Hợp Nhất (x{dupCount})
                          </button>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => setInspectTarget({ kind: 'pet', pet })}
                        className="px-2 py-0.5 rounded-lg bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-[10px] font-bold flex items-center gap-1 transition"
                      >
                        <Eye className="w-3 h-3" /> Chi Tiết
                      </button>
                    </div>
                  </div>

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

                <div className="pt-2 space-y-1.5">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Utensils className="w-3 h-3 text-cyan-400" />
                    <span>Cho ăn Thức Ăn Linh Thú (Rớt từ Vượt Ải &amp; Bế Quan):</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {PET_FOOD_ITEMS.map((food) => {
                      const count = petFoodBag[food.key] || 0;
                      return (
                        <button
                          key={food.key}
                          type="button"
                          disabled={count <= 0}
                          onClick={() => handleFeedPet(idx, food.key)}
                          className={`py-1.5 px-1 rounded-lg border text-[10px] font-bold flex flex-col items-center justify-center transition disabled:opacity-35 ${food.accent}`}
                          title={`+${food.exp} EXP (Còn: ${count})`}
                        >
                          <span className="truncate max-w-full">{food.label}</span>
                          <span className="text-[9px] font-mono opacity-85">
                            +{food.exp} • x{count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Khung Tiến Hóa 3 Bậc (Nguyên Bản -> Giác Tỉnh -> Thần Hóa) */}
                  {(() => {
                    const evo = pet.evolution_stage || 0;
                    return (
                      <div className="mt-2 pt-2 border-t border-slate-800/80 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-amber-300">
                            {evo === 0 ? 'Tiến Hóa: Bậc 1 (Nguyên Bản)' : evo === 1 ? '★ Bậc 2 (Giác Tỉnh)' : '👑 Bậc 3 (Thần Hóa Max)'}
                          </span>
                          {evo < 2 && (
                            <span className="text-[9px] text-slate-400">
                              Cần Lv.{evo === 0 ? 12 : 25} + Bảo Vật
                            </span>
                          )}
                        </div>
                        {evo < 2 && (
                          <>
                            <p className="text-[9px] text-slate-400 leading-snug">
                              {evo === 0
                                ? `Yêu cầu: Lv.12 • 3 Linh Thú Đan • 2 Tẩy Tủy Dịch • 1 Thú Hồn Tinh Thạch`
                                : `Yêu cầu: Lv.25 • 3 Huyết Nhục • 2 Thú Hồn Tinh Thạch • 1 Thái Cổ Thần Huyết`}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleAscendPetEvolution(idx)}
                              className="w-full py-1.5 rounded-lg bg-gradient-to-r from-amber-600/35 to-purple-600/35 hover:brightness-120 border border-amber-400/55 text-amber-200 text-[10px] font-black transition"
                            >
                              👑 Tiến Hóa Bậc {evo + 2} ({evo === 0 ? 'Giác Tỉnh +35%' : 'Thần Hóa +55%'})
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })()}
                </div>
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
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded border text-purple-300 bg-purple-950 border-purple-800">
                          Chuyển {gu.chuyen} • {GU_SUB_STAGES[gu.sub_stage || 0]}
                        </span>
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-400/90 text-slate-950">
                          {formatQualityLabel(gu.rarity, gu.quality_plus)}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white mt-1">{gu.name}</h3>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs font-mono font-bold text-yellow-400">
                      +{gu.atk_bonus * 3 + gu.def_bonus * 2 + gu.hp_bonus / 2} CP
                    </span>
                    <div className="flex items-center gap-1">
                      {(() => {
                        const baseKey = normalizeBaseUnitName(gu.name);
                        const dupCount = (profile.gu_storage || []).filter(
                          (s) => normalizeBaseUnitName(s.name) === baseKey
                        ).length;
                        if (dupCount <= 0) return null;
                        const nextQ = advanceQuality(gu.rarity, gu.quality_plus);
                        if (nextQ.isMax) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => handleFuseDuplicateGu(idx)}
                            className="px-2 py-0.5 rounded-lg bg-amber-500/25 hover:bg-amber-500/45 border border-amber-400/60 text-amber-200 text-[10px] font-black transition animate-pulse"
                            title={`Hợp nhất 1 bản sao trong kho để tăng lên ${formatQualityLabel(nextQ.nextRarity, nextQ.nextPlus)}`}
                          >
                            ✨ Hợp Nhất (x{dupCount})
                          </button>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => setInspectTarget({ kind: 'gu', gu })}
                        className="px-2 py-0.5 rounded-lg bg-purple-950/70 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-[10px] font-bold flex items-center gap-1 transition"
                      >
                        <Eye className="w-3 h-3" /> Chi Tiết
                      </button>
                    </div>
                  </div>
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

                {/* Khung Tiến Hóa 3 Bậc Cổ Trùng (Nguyên Bản -> Cổ Vương -> Tiên Cổ) */}
                {(() => {
                  const evo = gu.evolution_stage || 0;
                  return (
                    <div className="p-2.5 rounded-xl bg-purple-950/25 border border-purple-500/35 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-amber-300">
                          {evo === 0 ? 'Tiến Hóa: Bậc 1 (Nguyên Bản)' : evo === 1 ? '★ Bậc 2 (Cổ Vương)' : '👑 Bậc 3 (Tiên Cổ Max)'}
                        </span>
                        {evo < 2 && (
                          <span className="text-[9px] text-slate-400">
                            Cần Chuyển {evo === 0 ? 3 : 6} + Bảo Vật
                          </span>
                        )}
                      </div>
                      {evo < 2 && (
                        <>
                          <p className="text-[9px] text-slate-400 leading-snug">
                            {evo === 0
                              ? 'Yêu cầu: Chuyển 3 • 3 Thiên Niên Độc Thảo • 2 Huyết Tinh Ma Châu • 1 Cổ Nguyên Kết Tinh'
                              : 'Yêu cầu: Chuyển 6 • 3 Lạc Phách Sơn Tuyền • 2 Cổ Nguyên Kết Tinh • 1 Tiên Cổ Đạo Ngân'}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleAscendGuEvolution(idx)}
                            className="w-full py-1.5 rounded-lg bg-gradient-to-r from-purple-600/40 to-amber-600/35 hover:brightness-120 border border-amber-400/55 text-amber-200 text-[10px] font-black transition"
                          >
                            👑 Tiến Hóa Bậc {evo + 2} ({evo === 0 ? 'Cổ Vương +35%' : 'Tiên Cổ +55%'})
                          </button>
                        </>
                      )}
                    </div>
                  );
                })()}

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
                      {(gu.sub_stage || 0) >= 4
                        ? `ĐỘT PHÁ CHUYỂN ${gu.chuyen + 1}!`
                        : `LÊN ${GU_SUB_STAGES[(gu.sub_stage || 0) + 1].toUpperCase()}!`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================================================================ */}
      {/* 3. TOÀN BỘ KHO LINH THÚ / CỔ TRÙNG ĐÃ TRIỆU HỒI (TỪ TỤ BẢO BỒN)  */}
      {/* ================================================================ */}
      {(() => {
        const petList = profile.pet_storage || [];
        const guList = profile.gu_storage || [];
        const totalBench = isNguThu ? petList.length : guList.length;

        return (
          <div className="rounded-2xl border border-slate-700/80 bg-[#081210]/90 p-4 space-y-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-amber-200 flex items-center gap-2">
                  📦 Kho {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} Đã Sở Hữu ({totalBench})
                </h3>
                <p className="text-[11px] text-slate-400">
                  Mọi {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} bạn quay ra từ Tụ Bảo Bồn đều hiển thị đầy đủ tại đây. Bấm <strong>Chi Tiết</strong> để xem kỹ năng hoặc đưa lên Trận 1/2/3!
                </p>
              </div>
            </div>

            {totalBench === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 bg-black/35 p-5 text-center text-xs text-slate-400">
                Kho dự bị đang trống — tất cả {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} của bạn đang đứng ở đội hình xuất chiến phía trên (hoặc vào <strong>Tụ Bảo Bồn</strong> để triệu hồi thêm!).
              </div>
            ) : isNguThu ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {petList.map((pet, sIdx) => {
                  const art = getPetArt(pet.name, pet.evolution_stage);
                  const el = getUnitFiveElement(pet.name, 'NguThu');
                  const elMeta = FIVE_ELEMENT_META[el];
                  return (
                    <div
                      key={pet.id}
                      className="rounded-xl border border-cyan-500/25 bg-black/45 p-3 flex flex-col justify-between gap-2.5 hover:border-cyan-400/50 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl overflow-hidden border border-cyan-500/40 shrink-0 bg-black">
                          <img
                            src={art.src}
                            style={art.filter ? { filter: art.filter } : undefined}
                            alt={pet.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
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
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${elMeta.badgeClass}`}>
                              {elMeta.icon} {elMeta.label}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-white truncate mt-1">{pet.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Lv.{pet.level} • HP {pet.max_hp} • ATK {pet.atk} • DEF {pet.def}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInspectTarget({ kind: 'pet', pet })}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[10px] font-bold flex items-center gap-1 transition"
                        >
                          <Eye className="w-3 h-3" /> Chi Tiết
                        </button>
                        {[0, 1, 2].map((slotIdx) => (
                          <button
                            key={slotIdx}
                            type="button"
                            onClick={() => handleSwapFromStorage(slotIdx, sIdx)}
                            className="flex-1 py-1.5 rounded-lg bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-[10px] font-bold transition"
                            title={`Đưa vào Trận ${slotIdx + 1}`}
                          >
                            Trận {slotIdx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {guList.map((gu, sIdx) => {
                  const art = getGuArt(gu.name, gu.evolution_stage);
                  const el = getUnitFiveElement(gu.name, 'CoSu');
                  const elMeta = FIVE_ELEMENT_META[el];
                  return (
                    <div
                      key={gu.id}
                      className="rounded-xl border border-purple-500/25 bg-black/45 p-3 flex flex-col justify-between gap-2.5 hover:border-purple-400/50 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl overflow-hidden border border-purple-500/40 shrink-0 bg-black">
                          <img
                            src={art.src}
                            style={art.filter ? { filter: art.filter } : undefined}
                            alt={gu.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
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
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${elMeta.badgeClass}`}>
                              {elMeta.icon} {elMeta.label}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-white truncate mt-1">{gu.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Chuyển {gu.chuyen} • +{gu.hp_bonus} HP • +{gu.atk_bonus} ATK • +{gu.def_bonus} DEF
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInspectTarget({ kind: 'gu', gu })}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[10px] font-bold flex items-center gap-1 transition"
                        >
                          <Eye className="w-3 h-3" /> Chi Tiết
                        </button>
                        {[0, 1, 2].map((slotIdx) => (
                          <button
                            key={slotIdx}
                            type="button"
                            onClick={() => handleSwapFromStorage(slotIdx, sIdx)}
                            className="flex-1 py-1.5 rounded-lg bg-purple-950/70 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-[10px] font-bold transition"
                            title={`Trang bị vào Trận ${slotIdx + 1}`}
                          >
                            Trận {slotIdx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* ================================================================ */}
      {/* 4. MODAL XEM CHI TIẾT NHÂN VẬT LINH THÚ / CỔ TRÙNG               */}
      {/* ================================================================ */}
      {inspectTarget && (() => {
        const isPet = inspectTarget.kind === 'pet';
        const unitName = isPet ? inspectTarget.pet.name : inspectTarget.gu.name;
        const rarity = isPet ? inspectTarget.pet.rarity || 'R' : inspectTarget.gu.rarity || 'R';
        const evo = isPet ? inspectTarget.pet.evolution_stage || 0 : inspectTarget.gu.evolution_stage || 0;
        const art = isPet
          ? getPetArt(inspectTarget.pet.name, evo)
          : getGuArt(inspectTarget.gu.name, evo);
        const el = getUnitFiveElement(unitName, isPet ? 'NguThu' : 'CoSu');
        const elMeta = FIVE_ELEMENT_META[el];
        const counterMeta = FIVE_ELEMENT_META[elMeta.counters];
        const kit = isPet
          ? getUnitSkillKit(inspectTarget.pet.species || inspectTarget.pet.name, 'NguThu', inspectTarget.pet.skill_name)
          : getUnitSkillKit(inspectTarget.gu.name, 'CoSu', inspectTarget.gu.skill_name);

        return (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setInspectTarget(null)}
          >
            <div
              className="xianxia-panel rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-5 space-y-4 shadow-2xl border border-amber-400/45"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-amber-500/25 pb-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-400/70 bg-black shrink-0 shadow-xl">
                    <img
                      src={art.src}
                      style={art.filter ? { filter: art.filter } : undefined}
                      alt={unitName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                        {rarity}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${elMeta.badgeClass}`}>
                        {elMeta.icon} Hệ {elMeta.label} (Khắc {counterMeta.icon} {counterMeta.label} +30%)
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-950 border border-purple-500/40 text-purple-200">
                        {evo === 0 ? 'Bậc 1: Nguyên Bản' : evo === 1 ? (isPet ? '★ Bậc 2: Giác Tỉnh' : '★ Bậc 2: Cổ Vương') : (isPet ? '👑 Bậc 3: Thần Hóa' : '👑 Bậc 3: Tiên Cổ')}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-amber-100 mt-1">{unitName}</h3>
                    <p className="text-xs text-slate-300">
                      {isPet
                        ? `Chủng tộc: ${inspectTarget.pet.species} • Cấp ${inspectTarget.pet.level} • ${getPetTierName(inspectTarget.pet.tier)}`
                        : `Chuyển ${inspectTarget.gu.chuyen} • Vai trò: ${inspectTarget.gu.role} • Thức ăn: ${getFoodDisplayName(inspectTarget.gu.favorite_food)}`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInspectTarget(null)}
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chỉ số chi tiết */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-black/50 border border-rose-500/30">
                  <div className="text-[10px] text-slate-400">❤️ Sinh Lực</div>
                  <div className="text-sm font-mono font-black text-rose-300">
                    {isPet ? inspectTarget.pet.max_hp : `+${inspectTarget.gu.hp_bonus}`}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-black/50 border border-amber-500/30">
                  <div className="text-[10px] text-slate-400">⚔️ Công Kích</div>
                  <div className="text-sm font-mono font-black text-amber-300">
                    {isPet ? inspectTarget.pet.atk : `+${inspectTarget.gu.atk_bonus}`}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-black/50 border border-cyan-500/30">
                  <div className="text-[10px] text-slate-400">🛡️ Phòng Ngự</div>
                  <div className="text-sm font-mono font-black text-cyan-300">
                    {isPet ? inspectTarget.pet.def : `+${inspectTarget.gu.def_bonus}`}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-black/50 border border-emerald-500/30">
                  <div className="text-[10px] text-slate-400">💨 Tốc Độ</div>
                  <div className="text-sm font-mono font-black text-emerald-300">
                    {isPet ? inspectTarget.pet.spd : `+${inspectTarget.gu.spd_bonus}`}
                  </div>
                </div>
              </div>

              {/* Bộ Kỹ Năng Đầy Đủ */}
              <div className="rounded-xl border border-amber-500/25 bg-black/45 p-4 space-y-2.5 text-xs">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  📜 Bộ Kỹ Năng Chiến Đấu Chi Tiết
                </h4>
                <div>
                  <span className="font-bold text-cyan-300">⚔️ Đánh Thường — {kit.basicName}: </span>
                  <span className="text-slate-300">{kit.basicDesc}</span>
                </div>
                <div>
                  <span className="font-bold text-purple-300">✨ Tuyệt Kỹ — {kit.skillName} (35 Nộ): </span>
                  <span className="text-slate-300">{kit.skillDesc}</span>
                </div>
                <div>
                  <span className="font-bold text-amber-300">⚡ Đại Chiêu — {kit.ultName} (100 Nộ): </span>
                  <span className="text-slate-300">{kit.ultDesc}</span>
                </div>
                <div className="pt-2 border-t border-slate-800">
                  <span className="font-bold text-emerald-300">🌟 Nội Tại — {kit.passiveName}: </span>
                  <span className="text-slate-300">{kit.passiveDesc}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
