import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { PlayerProfile, LinhThu, CoTrung, GuFavoriteFood, Rarity } from '../types';
import { Utensils, Lock, PlusCircle, Sparkles, Home, Repeat, Flame, GripVertical, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { getSanctuaryBg, getPentagonSlotPositions, getPetArt, getGuArt, getCompanionDialogue } from '../utils/petAssets';
import { getGuLoreByName, getPetLoreByName, PET_POOL, GU_POOL, computeGuMaxExp, computePetMaxExp } from '../data/gachaPool';
import { CurrencyIcon } from './XianxiaIcons';
import {
  getAssistPetAura,
  getUnitSkillKit,
  resolveAllTeamCombos,
  GU_COMBO_RECIPES,
  PET_COMBO_RECIPES,
  PET_GUARDIAN_BOND_CATALOG,
  resolvePetGuardianBonds,
  getUnitFiveElement,
  FIVE_ELEMENT_META,
  suggestBestComboSquads,
  COMBAT_CLASS_META,
  getUnitCombatClass,
  getUnitRageCosts,
} from '../data/combatSkills';
import { AnimatedUnitSprite } from './AnimatedUnitSprite';
import { formatPetRealm, modifyBreakthroughItem, getRealmInfo, getSlotUnlockRequirement } from '../data/realmSystem';

interface CompanionViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
  inspectOnlyId?: string | null;
  onCloseInspectOnly?: () => void;
}

export const CompanionView: React.FC<CompanionViewProps> = ({
  profile,
  setProfile,
  addToast,
  inspectOnlyId = null,
  onCloseInspectOnly,
}) => {
  const [activeBubble, setActiveBubble] = useState<{ id: string; text: string } | null>(null);
  const [hoppingId, setHoppingId] = useState<string | null>(null);
  const [viewTab, setViewTab] = useState<'sanctuary' | 'collection'>('sanctuary');
  const [collectionFilter, setCollectionFilter] = useState<'ALL' | 'UR' | 'SSR' | 'SR' | 'R'>('ALL');
  const [storageRarityFilter, setStorageRarityFilter] = useState<'ALL' | 'UR' | 'SSR' | 'SR' | 'R'>('ALL');
  const [storageSlotMenuId, setStorageSlotMenuId] = useState<string | null>(null);
  const [detailSlotMenuOpen, setDetailSlotMenuOpen] = useState(false);
  const [dragPayload, setDragPayload] = useState<
    | { source: 'active'; idx: number }
    | { source: 'assist' }
    | { source: 'storage'; idx: number }
    | null
  >(null);
  const [dragOverTarget, setDragOverTarget] = useState<number | 'assist' | null>(null);
  const [inspectTarget, setInspectTarget] = useState<
    { kind: 'pet'; pet: LinhThu } | { kind: 'gu'; gu: CoTrung } | null
  >(null);

  useEffect(() => {
    setDetailSlotMenuOpen(false);
  }, [inspectTarget]);

  useEffect(() => {
    if (!inspectOnlyId) return;
    if (profile.faction === 'NguThu') {
      const found =
        profile.active_pets.find((p) => p.id === inspectOnlyId) ||
        (profile.assist_pet?.id === inspectOnlyId ? profile.assist_pet : null) ||
        (profile.pet_storage || []).find((p) => p.id === inspectOnlyId);
      if (found) setInspectTarget({ kind: 'pet', pet: found });
    } else {
      const found =
        profile.active_gus.find((g) => g.id === inspectOnlyId) ||
        (profile.assist_gu?.id === inspectOnlyId ? profile.assist_gu : null) ||
        (profile.gu_storage || []).find((g) => g.id === inspectOnlyId);
      if (found) setInspectTarget({ kind: 'gu', gu: found });
    }
  }, [inspectOnlyId, profile]);

  const closeInspectModal = () => {
    setInspectTarget(null);
    onCloseInspectOnly?.();
  };
  const [pendingRefine, setPendingRefine] = useState<
    | { kind: 'pet'; idx: number; pet: LinhThu; rewards: string[] }
    | { kind: 'gu'; idx: number; gu: CoTrung; rewards: string[] }
    | { kind: 'batch_rs'; count: number; rewards: string[] }
    | null
  >(null);

  // Giới hạn vị trận theo cảnh giới (mặc định 2; Trúc Cơ/2 Chuyển -> 3; Nguyên Anh/4 Chuyển -> 4; Hóa Thần/5 Chuyển -> Phụ Trợ)
  const realmInfo = getRealmInfo(profile);
  const maxSlots = realmInfo.maxSlots;
  const assistUnlocked = realmInfo.assistUnlocked;

  // Tự động chuẩn hóa nếu bản lưu cũ có số đơn vị ra sân vượt quá giới hạn cảnh giới hoặc Phụ Trợ chưa mở khóa
  useEffect(() => {
    const excessPets = profile.active_pets.length > maxSlots;
    const excessGus = profile.active_gus.length > maxSlots;
    const lockedAssistPet = !assistUnlocked && Boolean(profile.assist_pet);
    const lockedAssistGu = !assistUnlocked && Boolean(profile.assist_gu);
    if (excessPets || excessGus || lockedAssistPet || lockedAssistGu) {
      setProfile((prev) => {
        const extraPets = prev.active_pets.slice(maxSlots);
        const extraGus = prev.active_gus.slice(maxSlots);
        const returningAssistPet = !assistUnlocked && prev.assist_pet ? [prev.assist_pet] : [];
        const returningAssistGu = !assistUnlocked && prev.assist_gu ? [prev.assist_gu] : [];
        return {
          ...prev,
          active_pets: prev.active_pets.slice(0, maxSlots),
          assist_pet: assistUnlocked ? prev.assist_pet : null,
          pet_storage: [...extraPets, ...returningAssistPet, ...(prev.pet_storage || [])],
          active_gus: prev.active_gus.slice(0, maxSlots),
          assist_gu: assistUnlocked ? prev.assist_gu : null,
          gu_storage: [...extraGus, ...returningAssistGu, ...(prev.gu_storage || [])],
        };
      });
    }
  }, [
    profile.active_pets.length,
    profile.active_gus.length,
    profile.assist_pet,
    profile.assist_gu,
    maxSlots,
    assistUnlocked,
    setProfile,
  ]);

  const handleInteract = (id: string, name: string) => {
    setHoppingId(id);
    const quote = getCompanionDialogue(profile.faction, name);
    setActiveBubble({ id, text: quote });
    addToast(`❤️ ${name}: "${quote}"`);

    setTimeout(() => {
      setHoppingId((cur) => (cur === id ? null : cur));
    }, 600);
  };

  const petFoodBag = profile.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };

  const PET_FOOD_ITEMS = [
    { key: 'linh_thu_dan' as const, label: '💊 Sơ Cấp • Linh Thú Đan', exp: 65, accent: 'border-cyan-500/45 bg-cyan-950/50 text-cyan-200 hover:bg-cyan-900/60' },
    { key: 'chu_qua' as const, label: '🍑 Trung Cấp • Chu Quả', exp: 140, accent: 'border-amber-500/45 bg-amber-950/50 text-amber-200 hover:bg-amber-900/60' },
    { key: 'huyet_nhuc' as const, label: '🍖 Cao Cấp • Huyết Nhục', exp: 280, accent: 'border-rose-500/45 bg-rose-950/50 text-rose-200 hover:bg-rose-900/60' },
  ];

  // Cho linh thú ăn bằng 3 loại Thức Ăn Linh Thú (hỗ trợ cả 3 ô chính lẫn Trận Vị Phụ Trợ!)
  const handleFeedPet = (target: number | 'assist', foodKey: 'linh_thu_dan' | 'chu_qua' | 'huyet_nhuc') => {
    const foodCfg = PET_FOOD_ITEMS.find((f) => f.key === foodKey)!;
    const stock = petFoodBag[foodKey] || 0;
    if (stock <= 0) {
      addToast(`⚠️ Hết ${foodCfg.label}! Hãy Vượt Ải Cốt Truyện hoặc Bế Quan Pomodoro để kiếm thêm thức ăn Linh Thú!`);
      return;
    }

    setProfile((prev) => {
      const targetPet = target === 'assist' ? prev.assist_pet : prev.active_pets[target];
      if (!targetPet) return prev;
      const curBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
      const updated = {
        ...prev,
        pet_food_bag: {
          ...curBag,
          [foodKey]: Math.max(0, (curBag[foodKey] || 0) - 1),
        },
      };
      const pet = { ...targetPet };
      pet.exp += foodCfg.exp;
      let leveled = false;
      while (pet.exp >= pet.max_exp) {
        pet.exp -= pet.max_exp;
        pet.level += 1;
        pet.max_exp = computePetMaxExp(pet.level, pet.rarity);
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
        addToast(`🎉 [${pet.name}] ăn ${foodCfg.label} đã đột phá lên ${formatPetRealm(pet.level)}!`);
      } else {
        addToast(`${foodCfg.label} Đã cho [${pet.name}] ăn (+${foodCfg.exp} EXP)!`);
      }

      if (target === 'assist') {
        updated.assist_pet = pet;
      } else {
        const pets = [...prev.active_pets];
        pets[target] = pet;
        updated.active_pets = pets;
      }
      setHoppingId(pet.id);
      setTimeout(() => setHoppingId(null), 600);
      return updated;
    });
  };

  // Cho Linh Thú trong Kho ăn trực tiếp (không cần đưa vào đội hình mới cho ăn được!)
  const handleFeedStoragePet = (storageIdx: number, foodKey: 'linh_thu_dan' | 'chu_qua' | 'huyet_nhuc') => {
    const foodCfg = PET_FOOD_ITEMS.find((f) => f.key === foodKey)!;
    const stock = petFoodBag[foodKey] || 0;
    if (stock <= 0) {
      addToast(`⚠️ Hết ${foodCfg.label}! Hãy Vượt Ải Cốt Truyện hoặc Bế Quan Pomodoro để kiếm thêm thức ăn Linh Thú!`);
      return;
    }

    setProfile((prev) => {
      const storage = [...(prev.pet_storage || [])];
      const target = storage[storageIdx];
      if (!target) return prev;
      const curBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
      const pet = { ...target };
      pet.exp += foodCfg.exp;
      let leveled = false;
      while (pet.exp >= pet.max_exp) {
        pet.exp -= pet.max_exp;
        pet.level += 1;
        pet.max_exp = computePetMaxExp(pet.level, pet.rarity);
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
        addToast(`🎉 [${pet.name}] trong Kho ăn ${foodCfg.label} đã đột phá lên ${formatPetRealm(pet.level)}!`);
      } else {
        addToast(`${foodCfg.label} Đã cho [${pet.name}] trong Kho ăn (+${foodCfg.exp} EXP)!`);
      }

      storage[storageIdx] = pet;
      return {
        ...prev,
        pet_food_bag: {
          ...curBag,
          [foodKey]: Math.max(0, (curBag[foodKey] || 0) - 1),
        },
        pet_storage: storage,
      };
    });
  };

  // TIẾN HÓA 3 BẬC CHO LINH THÚ (Bậc 1 Nguyên Bản -> Bậc 2 Giác Tỉnh -> Bậc 3 Thần Hóa)
  const handleAscendPetEvolution = (target: number | 'assist') => {
    const pet = target === 'assist' ? profile.assist_pet : profile.active_pets[target];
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
      addToast(
        `⚠️ Tiến hóa Bậc ${stage + 2} yêu cầu [${pet.name}] đạt ${formatPetRealm(reqLevel)} (hiện ${formatPetRealm(pet.level)})!`
      );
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
      const targetPet = target === 'assist' ? prev.assist_pet : prev.active_pets[target];
      if (!targetPet) return prev;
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

      const p = { ...targetPet };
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

      if (target === 'assist') {
        next.assist_pet = p;
      } else {
        const pets = [...next.active_pets];
        pets[target] = p;
        next.active_pets = pets;
      }
      return next;
    });
    addToast(
      `👑 TIẾN HÓA BẬC ${stage + 2} THÀNH CÔNG! [${pet.name}] đã lột xác thành ${stage === 0 ? 'GIÁC TỈNH (+35% Chỉ Số)' : 'THẦN HÓA TỐI THƯỢNG (+55% Chỉ Số)'}!`
    );
  };

  // TIẾN HÓA 3 BẬC CHO CỔ TRÙNG (Bậc 1 Nguyên Bản -> Bậc 2 Cổ Vương -> Bậc 3 Tiên Cổ)
  const handleAscendGuEvolution = (target: number | 'assist') => {
    const gu = target === 'assist' ? profile.assist_gu : profile.active_gus[target];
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
      const targetGu = target === 'assist' ? prev.assist_gu : prev.active_gus[target];
      if (!targetGu) return prev;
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

      const g = { ...targetGu };
      const multAtkHp = stage === 0 ? 1.35 : 1.55;
      const multDef = stage === 0 ? 1.3 : 1.45;
      const baseName = g.name.replace(/\s*\[(Cổ Vương|Tiên Cổ)\]/g, '').trim();
      g.evolution_stage = (stage + 1) as 1 | 2;
      g.name = `${baseName} [${stage === 0 ? 'Cổ Vương' : 'Tiên Cổ'}]`;
      g.hp_bonus = Math.round(g.hp_bonus * multAtkHp);
      g.atk_bonus = Math.round(g.atk_bonus * multAtkHp);
      g.def_bonus = Math.round(g.def_bonus * multDef);
      g.spd_bonus += stage === 0 ? 6 : 10;

      if (target === 'assist') {
        next.assist_gu = g;
      } else {
        const gus = [...next.active_gus];
        gus[target] = g;
        next.active_gus = gus;
      }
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

  // CỔ SƯ: Cho Cổ ăn thức ăn yêu thích theo 3 cấp bậc (Sơ Cấp +60 EXP | Trung Cấp +200 EXP | Cao Cấp +540 EXP)
  const GU_FOOD_TIER_EXP = { so: 60, trung: 200, cao: 540 } as const;

  const getGuFoodTierStock = (food: GuFavoriteFood, tier: 'so' | 'trung' | 'cao'): number => {
    if (tier === 'so') return getFoodStock(food);
    const bag = profile.gu_food_tier_bag?.[food];
    return tier === 'trung' ? bag?.trung || 0 : bag?.cao || 0;
  };

  const handleCraftGuFoodTier = (food: GuFavoriteFood, targetTier: 'trung' | 'cao') => {
    const foodKey = getGuFoodInventoryKey(food);
    if (targetTier === 'trung') {
      if (profile.inventory[foodKey] < 3) {
        addToast(`⚠️ Cần 3 ${getFoodDisplayName(food)} (Sơ Cấp) để tinh luyện 1 phần Trung Cấp!`);
        return;
      }
      setProfile((prev) => {
        const inv = { ...prev.inventory, [foodKey]: Math.max(0, prev.inventory[foodKey] - 3) };
        const bag = { ...(prev.gu_food_tier_bag || {}) };
        const cur = bag[food] || { trung: 0, cao: 0 };
        bag[food] = { ...cur, trung: cur.trung + 1 };
        return { ...prev, inventory: inv, gu_food_tier_bag: bag };
      });
      addToast(`⚗️ Tinh luyện thành công +1 ${getFoodDisplayName(food)} [Trung Cấp] (+200 EXP)!`);
    } else {
      const curTrung = profile.gu_food_tier_bag?.[food]?.trung || 0;
      if (curTrung < 3) {
        addToast(`⚠️ Cần 3 ${getFoodDisplayName(food)} [Trung Cấp] để tinh luyện 1 phần Cao Cấp!`);
        return;
      }
      setProfile((prev) => {
        const bag = { ...(prev.gu_food_tier_bag || {}) };
        const cur = bag[food] || { trung: 0, cao: 0 };
        bag[food] = { trung: Math.max(0, cur.trung - 3), cao: cur.cao + 1 };
        return { ...prev, gu_food_tier_bag: bag };
      });
      addToast(`🔥 Tinh luyện thành công +1 ${getFoodDisplayName(food)} [Cao Cấp] (+540 EXP)!`);
    }
  };

  const handleFeedGu = (target: number | 'assist', tier: 'so' | 'trung' | 'cao' = 'so') => {
    const gu = target === 'assist' ? profile.assist_gu : profile.active_gus[target];
    if (!gu) return;
    const food = gu.favorite_food;
    const foodKey = getGuFoodInventoryKey(food);
    const stock = getGuFoodTierStock(food, tier);
    const tierLabel = tier === 'so' ? 'Sơ Cấp' : tier === 'trung' ? 'Trung Cấp' : 'Cao Cấp';

    if (stock <= 0) {
      addToast(
        tier === 'so'
          ? `⚠️ Hết ${getFoodDisplayName(food)} [Sơ Cấp]! Hãy Bế Quan Pomodoro hoặc Luyện Hóa Cổ dư để kiếm thêm!`
          : `⚠️ Hết ${getFoodDisplayName(food)} [${tierLabel}]! Bạn có thể tinh luyện từ bậc thấp hơn ngay bên dưới.`
      );
      return;
    }

    const expGain = GU_FOOD_TIER_EXP[tier];
    setProfile((prev) => {
      const targetGu = target === 'assist' ? prev.assist_gu : prev.active_gus[target];
      if (!targetGu) return prev;
      const inv = { ...prev.inventory };
      const bag = { ...(prev.gu_food_tier_bag || {}) };
      if (tier === 'so') {
        inv[foodKey] = Math.max(0, inv[foodKey] - 1);
      } else {
        const cur = bag[food] || { trung: 0, cao: 0 };
        bag[food] =
          tier === 'trung'
            ? { ...cur, trung: Math.max(0, cur.trung - 1) }
            : { ...cur, cao: Math.max(0, cur.cao - 1) };
      }

      const g = { ...targetGu };
      const maxExp = g.max_exp || computeGuMaxExp(g.chuyen, g.sub_stage || 0, g.rarity);
      g.max_exp = maxExp;
      g.exp = Math.min(maxExp, (g.exp || 0) + expGain);
      g.current_food_eaten = Math.round((g.exp / maxExp) * g.food_needed_for_evolution);
      g.is_dormant = false;
      g.level_schema_version = 5;
      setHoppingId(g.id);
      setTimeout(() => setHoppingId(null), 600);
      addToast(
        `🍃 Cho [${g.name}] ăn ${getFoodDisplayName(food)} [${tierLabel}] (+${expGain} EXP • ${g.exp}/${maxExp})!`
      );
      if (target === 'assist') {
        return { ...prev, inventory: inv, gu_food_tier_bag: bag, assist_gu: g };
      }
      const gus = [...prev.active_gus];
      gus[target] = g;
      return { ...prev, inventory: inv, gu_food_tier_bag: bag, active_gus: gus };
    });
  };

  // Cho Cổ Trùng trong Kho ăn trực tiếp (không cần lắp vào đội hình mới cho ăn được!)
  const handleFeedStorageGu = (storageIdx: number, tier: 'so' | 'trung' | 'cao' = 'so') => {
    const gu = (profile.gu_storage || [])[storageIdx];
    if (!gu) return;
    const food = gu.favorite_food;
    const foodKey = getGuFoodInventoryKey(food);
    const stock = getGuFoodTierStock(food, tier);
    const tierLabel = tier === 'so' ? 'Sơ Cấp' : tier === 'trung' ? 'Trung Cấp' : 'Cao Cấp';

    if (stock <= 0) {
      addToast(
        tier === 'so'
          ? `⚠️ Hết ${getFoodDisplayName(food)} [Sơ Cấp]! Hãy Bế Quan Pomodoro hoặc Luyện Hóa Cổ dư để kiếm thêm!`
          : `⚠️ Hết ${getFoodDisplayName(food)} [${tierLabel}]! Bạn có thể tinh luyện từ bậc thấp hơn.`
      );
      return;
    }

    const expGain = GU_FOOD_TIER_EXP[tier];
    setProfile((prev) => {
      const storage = [...(prev.gu_storage || [])];
      const target = storage[storageIdx];
      if (!target) return prev;
      const inv = { ...prev.inventory };
      const bag = { ...(prev.gu_food_tier_bag || {}) };
      if (tier === 'so') {
        inv[foodKey] = Math.max(0, inv[foodKey] - 1);
      } else {
        const cur = bag[food] || { trung: 0, cao: 0 };
        bag[food] =
          tier === 'trung'
            ? { ...cur, trung: Math.max(0, cur.trung - 1) }
            : { ...cur, cao: Math.max(0, cur.cao - 1) };
      }

      const g = { ...target };
      const maxExp = g.max_exp || computeGuMaxExp(g.chuyen, g.sub_stage || 0, g.rarity);
      g.max_exp = maxExp;
      g.exp = Math.min(maxExp, (g.exp || 0) + expGain);
      g.current_food_eaten = Math.round((g.exp / maxExp) * g.food_needed_for_evolution);
      g.is_dormant = false;
      g.level_schema_version = 5;
      storage[storageIdx] = g;
      addToast(
        `🍃 Cho [${g.name}] trong Kho ăn ${getFoodDisplayName(food)} [${tierLabel}] (+${expGain} EXP • ${g.exp}/${maxExp})!`
      );
      return { ...prev, inventory: inv, gu_food_tier_bag: bag, gu_storage: storage };
    });
  };

  const GU_SUB_STAGES = ['Sơ Giai', 'Trung Giai', 'Cao Giai', 'Đỉnh Phong', 'Đại Viên Mãn'];

  const normalizeBaseUnitName = (name: string): string =>
    name
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s*\[[^\]]*\]/g, '')
      .trim()
      .toLowerCase();

  const formatQualityLabel = (rarity?: Rarity, plus?: number): string => {
    const r = rarity || 'R';
    if (r === 'LR') return 'LR';
    const p = plus || 0;
    return `${r}${'+'.repeat(Math.max(0, Math.min(3, p)))}`;
  };

  const getQualityBadgeClass = (rarity?: Rarity): string => {
    if (rarity === 'LR') return 'badge-lr-prismatic';
    if (rarity === 'UR') return 'badge-ur-crimson';
    if (rarity === 'SSR') return 'bg-amber-400 text-slate-950 border border-amber-200/80';
    if (rarity === 'SR') return 'bg-purple-600 text-white border border-purple-300/60';
    return 'bg-slate-700 text-slate-100 border border-slate-500/60';
  };

  // Xác định TƯ CHẤT GỐC (xuất phát điểm) của Linh Thú / Cổ Trùng để tô màu viền phân biệt rõ khi chọn Combo!
  const getBaseUnitRarity = (name: string, faction: 'NguThu' | 'CoSu', fallback?: Rarity): Rarity => {
    const clean = normalizeBaseUnitName(name);
    if (faction === 'NguThu') {
      const found = PET_POOL.find(
        (t) =>
          normalizeBaseUnitName(t.name) === clean ||
          normalizeBaseUnitName(t.species) === clean
      );
      return found ? found.rarity : fallback || 'R';
    }
    if (clean.includes('đồng cốt')) return 'R';
    if (clean.includes('nguyệt quang')) return 'R';
    const found = GU_POOL.find((t) => normalizeBaseUnitName(t.name) === clean);
    return found ? found.rarity : fallback || 'R';
  };

  const getBaseBorderClass = (rarity: Rarity = 'R'): string => {
    if (rarity === 'LR') {
      return 'border-rose-400/90 ring-1 ring-rose-300/45 shadow-lg shadow-rose-500/25 bg-gradient-to-b from-[#2b0b1d] via-[#1a0814] to-[#0f050b] card-lr-glow';
    }
    if (rarity === 'UR') {
      return 'border-red-500/90 ring-1 ring-red-400/40 shadow-lg shadow-red-600/20 bg-gradient-to-b from-[#2c0b0e] via-[#190809] to-[#0e0506] card-ur-glow';
    }
    if (rarity === 'SSR') {
      return 'border-amber-400/85 ring-1 ring-amber-300/30 shadow-lg shadow-amber-500/15 bg-gradient-to-b from-[#291b07] via-[#171006] to-[#0d0904]';
    }
    if (rarity === 'SR') {
      return 'border-purple-400/85 ring-1 ring-purple-400/25 shadow-md shadow-purple-500/20 bg-gradient-to-b from-[#23103a] via-[#160a26] to-[#0d0617]';
    }
    return 'border-slate-600/70 bg-black/55';
  };

  const getBasePortraitBorderClass = (rarity: Rarity = 'R'): string => {
    if (rarity === 'LR') return 'border-2 border-rose-400';
    if (rarity === 'UR') return 'border-2 border-red-500';
    if (rarity === 'SSR') return 'border-2 border-amber-400';
    if (rarity === 'SR') return 'border-2 border-purple-400';
    return 'border border-slate-500/80';
  };

  const advanceQuality = (
    rarity?: Rarity,
    plus?: number
  ): { nextRarity: Rarity; nextPlus: number; tieredUp: boolean; isMax: boolean } => {
    const r = rarity || 'R';
    const p = plus || 0;
    if (r === 'LR') return { nextRarity: 'LR', nextPlus: 0, tieredUp: false, isMax: true };
    if (p < 3) return { nextRarity: r, nextPlus: p + 1, tieredUp: false, isMax: false };
    // p === 3 -> Thăng hẳn lên bậc Phẩm Chất tiếp theo: R+++ -> SR -> ... -> SSR+++ -> UR -> UR+++ -> LR (Đa Sắc)!
    if (r === 'R') return { nextRarity: 'SR', nextPlus: 0, tieredUp: true, isMax: false };
    if (r === 'SR') return { nextRarity: 'SSR', nextPlus: 0, tieredUp: true, isMax: false };
    if (r === 'SSR') return { nextRarity: 'UR', nextPlus: 0, tieredUp: true, isMax: false };
    return { nextRarity: 'LR', nextPlus: 0, tieredUp: true, isMax: false };
  };

  // HỢP NHẤT CỔ TRÙNG TRÙNG NHAU TĂNG TƯ CHẤT (R -> SR -> SSR -> UR [Đỏ] -> UR+ -> UR++ -> UR+++ -> LR [Đa Sắc])
  const handleFuseDuplicateGu = (target: number | 'assist') => {
    const gu = target === 'assist' ? profile.assist_gu : profile.active_gus[target];
    if (!gu) return;
    const step = advanceQuality(gu.rarity, gu.quality_plus);
    if (step.isMax) {
      addToast(`🌈 [${gu.name}] đã đạt tư chất tối thượng LR (Đa Sắc)!`);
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
    // Cân bằng tư chất: hợp nhất tăng +4% mỗi bậc (+) và +6% khi đột phá phẩm chất -> con R lên SSR mạnh ~8 phần SSR gốc!
    const mult = step.tieredUp ? 1.06 : 1.04;

    setProfile((prev) => {
      const targetGu = target === 'assist' ? prev.assist_gu : prev.active_gus[target];
      if (!targetGu) return prev;
      const nextStorage = [...(prev.gu_storage || [])];
      const idxToRemove = nextStorage.findIndex((s) => normalizeBaseUnitName(s.name) === baseKey);
      if (idxToRemove < 0) return prev;
      nextStorage.splice(idxToRemove, 1);

      const g = { ...targetGu };
      g.rarity = step.nextRarity;
      g.quality_plus = step.nextPlus;
      g.hp_bonus = Math.round(g.hp_bonus * mult) + 3;
      g.atk_bonus = Math.round(g.atk_bonus * mult) + 1;
      g.def_bonus = Math.round(g.def_bonus * mult) + 1;
      g.spd_bonus += 1;
      if (target === 'assist') {
        return { ...prev, assist_gu: g, gu_storage: nextStorage };
      }
      const nextActive = [...prev.active_gus];
      nextActive[target] = g;
      return { ...prev, active_gus: nextActive, gu_storage: nextStorage };
    });

    const newBadge = formatQualityLabel(step.nextRarity, step.nextPlus);
    addToast(
      step.tieredUp
        ? `🌟 ĐỘT PHÁ TƯ CHẤT! Hợp nhất [${gu.name}] thăng cấp lên [${newBadge}] (+6% Chỉ Số Cơ Bản)!`
        : `✨ Hợp nhất bản sao thành công! [${gu.name}] tăng tư chất lên [${newBadge}] (+4% Chỉ Số Cơ Bản)!`
    );
  };

  // HỢP NHẤT LINH THÚ TRÙNG NHAU TĂNG TƯ CHẤT (R -> SR -> SSR -> UR [Đỏ] -> LR [Đa Sắc])
  const handleFuseDuplicatePet = (target: number | 'assist') => {
    const pet = target === 'assist' ? profile.assist_pet : profile.active_pets[target];
    if (!pet) return;
    const step = advanceQuality(pet.rarity, pet.quality_plus);
    if (step.isMax) {
      addToast(`🌈 [${pet.name}] đã đạt tư chất tối thượng LR (Đa Sắc)!`);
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
    const mult = step.tieredUp ? 1.06 : 1.04;

    setProfile((prev) => {
      const targetPet = target === 'assist' ? prev.assist_pet : prev.active_pets[target];
      if (!targetPet) return prev;
      const nextStorage = [...(prev.pet_storage || [])];
      const idxToRemove = nextStorage.findIndex(
        (s) => normalizeBaseUnitName(s.species || s.name) === baseKey
      );
      if (idxToRemove < 0) return prev;
      nextStorage.splice(idxToRemove, 1);

      const p = { ...targetPet };
      p.rarity = step.nextRarity;
      p.quality_plus = step.nextPlus;
      p.max_hp = Math.round(p.max_hp * mult) + 4;
      p.hp = p.max_hp;
      p.atk = Math.round(p.atk * mult) + 1;
      p.def = Math.round(p.def * mult) + 1;
      p.spd += 1;
      if (target === 'assist') {
        return { ...prev, assist_pet: p, pet_storage: nextStorage };
      }
      const nextActive = [...prev.active_pets];
      nextActive[target] = p;
      return { ...prev, active_pets: nextActive, pet_storage: nextStorage };
    });

    const newBadge = formatQualityLabel(step.nextRarity, step.nextPlus);
    addToast(
      step.tieredUp
        ? `🌟 ĐỘT PHÁ TƯ CHẤT! Hợp nhất [${pet.name}] thăng cấp lên [${newBadge}] (+6% Chỉ Số Cơ Bản)!`
        : `✨ Hợp nhất bản sao thành công! [${pet.name}] tăng tư chất lên [${newBadge}] (+4% Chỉ Số Cơ Bản)!`
    );
  };

  // =========================================================================
  // HỢP NHẤT & LUYỆN HÓA (PHÂN GIẢI LẤY NGUYÊN LIỆU TĂNG CẤP) NGAY TRONG KHO
  // =========================================================================
  const getGuFoodInventoryKey = (food: GuFavoriteFood): keyof typeof profile.inventory => {
    switch (food) {
      case 'NguyetLanDiep': return 'food_nguyet_lan';
      case 'ThanhTrucTuu': return 'food_thanh_truc';
      case 'HacTruNhuc': return 'food_hac_tru';
      case 'BachHoaMat': return 'food_bach_hoa';
      case 'HoangKimDiep': return 'food_hoang_kim';
      case 'LacPhachThuy': return 'food_lac_phach';
      case 'ThienNienDoc': return 'food_thien_nien_doc';
      default: return 'food_nguyet_lan';
    }
  };

  const handleFuseStoragePet = (storageIdx: number) => {
    const storage = profile.pet_storage || [];
    const target = storage[storageIdx];
    if (!target) return;
    const step = advanceQuality(target.rarity, target.quality_plus);
    if (step.isMax) {
      addToast(`🌈 [${target.name}] đã đạt tư chất tối thượng LR (Đa Sắc)!`);
      return;
    }

    const baseKey = normalizeBaseUnitName(target.species || target.name);
    const dupIdx = storage.findIndex(
      (s, i) => i !== storageIdx && normalizeBaseUnitName(s.species || s.name) === baseKey
    );
    if (dupIdx < 0) {
      addToast(`⚠️ Không có thêm bản sao [${target.species || target.name}] trong Kho để hợp nhất!`);
      return;
    }

    confetti({ particleCount: step.tieredUp ? 160 : 80, spread: step.tieredUp ? 95 : 65, origin: { y: 0.55 } });
    const mult = step.tieredUp ? 1.06 : 1.04;

    setProfile((prev) => {
      const nextStorage = [...(prev.pet_storage || [])];
      const t = { ...nextStorage[storageIdx] };
      const removeIdx = nextStorage.findIndex(
        (s, i) => i !== storageIdx && normalizeBaseUnitName(s.species || s.name) === baseKey
      );
      if (removeIdx < 0) return prev;
      t.rarity = step.nextRarity;
      t.quality_plus = step.nextPlus;
      t.max_hp = Math.round(t.max_hp * mult) + 4;
      t.hp = t.max_hp;
      t.atk = Math.round(t.atk * mult) + 1;
      t.def = Math.round(t.def * mult) + 1;
      t.spd += 1;
      nextStorage[storageIdx] = t;
      nextStorage.splice(removeIdx, 1);
      return { ...prev, pet_storage: nextStorage };
    });

    const newBadge = formatQualityLabel(step.nextRarity, step.nextPlus);
    addToast(
      step.tieredUp
        ? `🌟 HỢP NHẤT TRONG KHO! [${target.name}] đột phá lên [${newBadge}] (+6% Chỉ Số)!`
        : `✨ Hợp nhất trong Kho thành công! [${target.name}] tăng lên [${newBadge}] (+4% Chỉ Số)!`
    );
  };

  const handleFuseStorageGu = (storageIdx: number) => {
    const storage = profile.gu_storage || [];
    const target = storage[storageIdx];
    if (!target) return;
    const step = advanceQuality(target.rarity, target.quality_plus);
    if (step.isMax) {
      addToast(`🌈 [${target.name}] đã đạt tư chất tối thượng LR (Đa Sắc)!`);
      return;
    }

    const baseKey = normalizeBaseUnitName(target.name);
    const dupIdx = storage.findIndex(
      (s, i) => i !== storageIdx && normalizeBaseUnitName(s.name) === baseKey
    );
    if (dupIdx < 0) {
      addToast(`⚠️ Không có thêm bản sao [${target.name}] trong Kho để hợp nhất!`);
      return;
    }

    confetti({ particleCount: step.tieredUp ? 160 : 80, spread: step.tieredUp ? 95 : 65, origin: { y: 0.55 } });
    const mult = step.tieredUp ? 1.06 : 1.04;

    setProfile((prev) => {
      const nextStorage = [...(prev.gu_storage || [])];
      const g = { ...nextStorage[storageIdx] };
      const removeIdx = nextStorage.findIndex(
        (s, i) => i !== storageIdx && normalizeBaseUnitName(s.name) === baseKey
      );
      if (removeIdx < 0) return prev;
      g.rarity = step.nextRarity;
      g.quality_plus = step.nextPlus;
      g.hp_bonus = Math.round(g.hp_bonus * mult) + 3;
      g.atk_bonus = Math.round(g.atk_bonus * mult) + 1;
      g.def_bonus = Math.round(g.def_bonus * mult) + 1;
      g.spd_bonus += 1;
      nextStorage[storageIdx] = g;
      nextStorage.splice(removeIdx, 1);
      return { ...prev, gu_storage: nextStorage };
    });

    const newBadge = formatQualityLabel(step.nextRarity, step.nextPlus);
    addToast(
      step.tieredUp
        ? `🌟 HỢP NHẤT TRONG KHO! [${target.name}] đột phá lên [${newBadge}] (+6% Chỉ Số)!`
        : `✨ Hợp nhất trong Kho thành công! [${target.name}] tăng lên [${newBadge}] (+4% Chỉ Số)!`
    );
  };

  const requestRefineStoragePet = (storageIdx: number) => {
    const target = (profile.pet_storage || [])[storageIdx];
    if (!target) return;
    const r = target.rarity || 'R';
    const danAdd = r === 'R' ? 2 : r === 'SR' ? 3 : 0;
    const chuQuaAdd = r === 'SR' ? 2 : r === 'SSR' ? 3 : 0;
    const huyetAdd = r === 'SSR' ? 2 : r === 'UR' || r === 'LR' ? 5 : 0;
    const linhThachAdd = r === 'R' ? 40 : r === 'SR' ? 90 : r === 'SSR' ? 180 : 350;
    const giveThuHon = r === 'UR' || r === 'LR';
    const rewards = [
      danAdd > 0 ? `+${danAdd} 💊 Linh Thú Đan` : '',
      chuQuaAdd > 0 ? `+${chuQuaAdd} 🍑 Chu Quả` : '',
      huyetAdd > 0 ? `+${huyetAdd} 🍖 Huyết Nhục` : '',
      giveThuHon ? `+1 🔥 Thú Hồn Tinh Thạch` : '',
      `+${linhThachAdd} 💎 Linh Thạch`,
    ].filter(Boolean);
    setPendingRefine({ kind: 'pet', idx: storageIdx, pet: target, rewards });
  };

  const requestRefineStorageGu = (storageIdx: number) => {
    const target = (profile.gu_storage || [])[storageIdx];
    if (!target) return;
    const r = target.rarity || 'R';
    const foodAmt = r === 'R' ? 3 : r === 'SR' ? 5 : r === 'SSR' ? 7 : 10;
    const extraDoc = r === 'SSR' ? 2 : 0;
    const nguyenThachAdd = r === 'R' ? 40 : r === 'SR' ? 90 : r === 'SSR' ? 180 : 350;
    const giveCoNguyen = r === 'UR' || r === 'LR';
    const rewards = [
      `+${foodAmt} ${getFoodDisplayName(target.favorite_food)}`,
      extraDoc > 0 ? `+${extraDoc} ☠️ Thiên Niên Độc` : '',
      giveCoNguyen ? `+1 🔮 Cổ Nguyên Kết Tinh` : '',
      `+${nguyenThachAdd} 🪙 Nguyên Thạch`,
    ].filter(Boolean);
    setPendingRefine({ kind: 'gu', idx: storageIdx, gu: target, rewards });
  };

  const requestRefineAllDuplicateRS = () => {
    if (isNguThu) {
      const storage = profile.pet_storage || [];
      const seen = new Set<string>(
        profile.active_pets.map((p) => normalizeBaseUnitName(p.species || p.name))
      );
      let count = 0;
      let danAdd = 0;
      let chuQuaAdd = 0;
      let ltAdd = 0;
      for (const p of storage) {
        const key = normalizeBaseUnitName(p.species || p.name);
        const isRS = (p.rarity || 'R') === 'R' || p.rarity === 'SR';
        if (isRS && seen.has(key)) {
          count += 1;
          if (p.rarity === 'SR') {
            danAdd += 3;
            chuQuaAdd += 2;
            ltAdd += 90;
          } else {
            danAdd += 2;
            ltAdd += 40;
          }
        } else {
          seen.add(key);
        }
      }
      if (count === 0) {
        addToast('⚠️ Không có bản sao R/SR dư nào trong Kho để luyện hóa nhanh!');
        return;
      }
      const rewards = [
        danAdd > 0 ? `+${danAdd} 💊 Linh Thú Đan` : '',
        chuQuaAdd > 0 ? `+${chuQuaAdd} 🍑 Chu Quả` : '',
        `+${ltAdd} 💎 Linh Thạch`,
      ].filter(Boolean);
      setPendingRefine({ kind: 'batch_rs', count, rewards });
    } else {
      const storage = profile.gu_storage || [];
      const seen = new Set<string>(profile.active_gus.map((g) => normalizeBaseUnitName(g.name)));
      let count = 0;
      let totalFoods = 0;
      let ntAdd = 0;
      for (const g of storage) {
        const key = normalizeBaseUnitName(g.name);
        const isRS = (g.rarity || 'R') === 'R' || g.rarity === 'SR';
        if (isRS && seen.has(key)) {
          count += 1;
          totalFoods += g.rarity === 'SR' ? 5 : 3;
          ntAdd += g.rarity === 'SR' ? 90 : 40;
        } else {
          seen.add(key);
        }
      }
      if (count === 0) {
        addToast('⚠️ Không có bản sao Cổ Trùng R/SR dư nào trong Kho để luyện hóa nhanh!');
        return;
      }
      setPendingRefine({
        kind: 'batch_rs',
        count,
        rewards: [`+${totalFoods} Thức Ăn Cổ Trùng yêu thích`, `+${ntAdd} 🪙 Nguyên Thạch`],
      });
    }
  };

  const confirmPendingRefine = () => {
    if (!pendingRefine) return;
    if (pendingRefine.kind === 'pet') handleRefineStoragePet(pendingRefine.idx);
    else if (pendingRefine.kind === 'gu') handleRefineStorageGu(pendingRefine.idx);
    else handleRefineAllDuplicateRS();
    setPendingRefine(null);
  };

  const handleRefineStoragePet = (storageIdx: number) => {
    const storage = profile.pet_storage || [];
    const target = storage[storageIdx];
    if (!target) return;
    const r = target.rarity || 'R';
    const danAdd = r === 'R' ? 2 : r === 'SR' ? 3 : 0;
    const chuQuaAdd = r === 'SR' ? 2 : r === 'SSR' ? 3 : 0;
    const huyetAdd = r === 'SSR' ? 2 : r === 'UR' || r === 'LR' ? 5 : 0;
    const linhThachAdd = r === 'R' ? 40 : r === 'SR' ? 90 : r === 'SSR' ? 180 : 350;
    const giveThuHon = r === 'UR' || r === 'LR';

    setProfile((prev) => {
      const nextStorage = [...(prev.pet_storage || [])];
      if (!nextStorage[storageIdx]) return prev;
      nextStorage.splice(storageIdx, 1);
      const curBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
      let next: PlayerProfile = {
        ...prev,
        pet_storage: nextStorage,
        inventory: { ...prev.inventory, linh_thach: prev.inventory.linh_thach + linhThachAdd },
        pet_food_bag: {
          linh_thu_dan: (curBag.linh_thu_dan || 0) + danAdd,
          chu_qua: (curBag.chu_qua || 0) + chuQuaAdd,
          huyet_nhuc: (curBag.huyet_nhuc || 0) + huyetAdd,
        },
      };
      if (giveThuHon) next = modifyBreakthroughItem(next, 'thu_hon_tinh_thach', 1);
      return next;
    });

    const parts = [
      danAdd > 0 ? `+${danAdd} 💊 Linh Thú Đan` : '',
      chuQuaAdd > 0 ? `+${chuQuaAdd} 🍑 Chu Quả` : '',
      huyetAdd > 0 ? `+${huyetAdd} 🍖 Huyết Nhục` : '',
      giveThuHon ? `+1 🔥 Thú Hồn Tinh Thạch` : '',
      `+${linhThachAdd} 💎 Linh Thạch`,
    ].filter(Boolean);
    addToast(`🔥 Đã Luyện Hóa [${target.name}] thành nguyên liệu tăng cấp: ${parts.join(', ')}!`);
  };

  const handleRefineStorageGu = (storageIdx: number) => {
    const storage = profile.gu_storage || [];
    const target = storage[storageIdx];
    if (!target) return;
    const r = target.rarity || 'R';
    const foodKey = getGuFoodInventoryKey(target.favorite_food);
    const foodAmt = r === 'R' ? 3 : r === 'SR' ? 5 : r === 'SSR' ? 7 : 10;
    const extraDoc = r === 'SSR' ? 2 : 0;
    const nguyenThachAdd = r === 'R' ? 40 : r === 'SR' ? 90 : r === 'SSR' ? 180 : 350;
    const giveCoNguyen = r === 'UR' || r === 'LR';

    setProfile((prev) => {
      const nextStorage = [...(prev.gu_storage || [])];
      if (!nextStorage[storageIdx]) return prev;
      nextStorage.splice(storageIdx, 1);
      const inv = { ...prev.inventory };
      inv[foodKey] = (inv[foodKey] || 0) + foodAmt;
      if (extraDoc > 0) inv.food_thien_nien_doc = (inv.food_thien_nien_doc || 0) + extraDoc;
      inv.nguyen_thach = (inv.nguyen_thach || 0) + nguyenThachAdd;
      let next: PlayerProfile = {
        ...prev,
        gu_storage: nextStorage,
        inventory: inv,
      };
      if (giveCoNguyen) next = modifyBreakthroughItem(next, 'co_nguyen_ket_tinh', 1);
      return next;
    });

    const parts = [
      `+${foodAmt} ${getFoodDisplayName(target.favorite_food)}`,
      extraDoc > 0 ? `+${extraDoc} ☠️ Thiên Niên Độc` : '',
      giveCoNguyen ? `+1 🔮 Cổ Nguyên Kết Tinh` : '',
      `+${nguyenThachAdd} 🪙 Nguyên Thạch`,
    ].filter(Boolean);
    addToast(`🔥 Đã Luyện Hóa [${target.name}] thành nguyên liệu tăng cấp: ${parts.join(', ')}!`);
  };

  const handleRefineAllDuplicateRS = () => {
    if (isNguThu) {
      const storage = profile.pet_storage || [];
      const seen = new Set<string>(
        profile.active_pets.map((p) => normalizeBaseUnitName(p.species || p.name))
      );
      const kept: LinhThu[] = [];
      let count = 0;
      let danAdd = 0;
      let chuQuaAdd = 0;
      let ltAdd = 0;

      for (const p of storage) {
        const key = normalizeBaseUnitName(p.species || p.name);
        const isRS = (p.rarity || 'R') === 'R' || p.rarity === 'SR';
        if (isRS && seen.has(key)) {
          count += 1;
          if (p.rarity === 'SR') {
            danAdd += 3;
            chuQuaAdd += 2;
            ltAdd += 90;
          } else {
            danAdd += 2;
            ltAdd += 40;
          }
        } else {
          seen.add(key);
          kept.push(p);
        }
      }
      if (count === 0) {
        addToast('⚠️ Không có bản sao R/SR dư nào trong Kho để luyện hóa nhanh!');
        return;
      }
      setProfile((prev) => {
        const curBag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
        return {
          ...prev,
          pet_storage: kept,
          inventory: { ...prev.inventory, linh_thach: prev.inventory.linh_thach + ltAdd },
          pet_food_bag: {
            ...curBag,
            linh_thu_dan: (curBag.linh_thu_dan || 0) + danAdd,
            chu_qua: (curBag.chu_qua || 0) + chuQuaAdd,
          },
        };
      });
      addToast(
        `🔥 Luyện hóa nhanh ${count} Linh Thú R/SR trùng lặp ➔ +${danAdd} 💊 Linh Thú Đan, +${chuQuaAdd} 🍑 Chu Quả, +${ltAdd} 💎 Linh Thạch!`
      );
    } else {
      const storage = profile.gu_storage || [];
      const seen = new Set<string>(profile.active_gus.map((g) => normalizeBaseUnitName(g.name)));
      const kept: CoTrung[] = [];
      let count = 0;
      let ntAdd = 0;
      const foodGain: Partial<Record<keyof typeof profile.inventory, number>> = {};

      for (const g of storage) {
        const key = normalizeBaseUnitName(g.name);
        const isRS = (g.rarity || 'R') === 'R' || g.rarity === 'SR';
        if (isRS && seen.has(key)) {
          count += 1;
          const fk = getGuFoodInventoryKey(g.favorite_food);
          const amt = g.rarity === 'SR' ? 5 : 3;
          foodGain[fk] = (foodGain[fk] || 0) + amt;
          ntAdd += g.rarity === 'SR' ? 90 : 40;
        } else {
          seen.add(key);
          kept.push(g);
        }
      }
      if (count === 0) {
        addToast('⚠️ Không có bản sao Cổ Trùng R/SR dư nào trong Kho để luyện hóa nhanh!');
        return;
      }
      setProfile((prev) => {
        const inv = { ...prev.inventory };
        for (const [k, v] of Object.entries(foodGain)) {
          const key = k as keyof typeof inv;
          inv[key] = (inv[key] || 0) + (v || 0);
        }
        inv.nguyen_thach = (inv.nguyen_thach || 0) + ntAdd;
        return { ...prev, gu_storage: kept, inventory: inv };
      });
      const totalFoods = Object.values(foodGain).reduce((s, v) => s + (v || 0), 0);
      addToast(
        `🔥 Luyện hóa nhanh ${count} Cổ Trùng R/SR trùng lặp ➔ +${totalFoods} Thức Ăn Cổ Trùng & +${ntAdd} 🪙 Nguyên Thạch!`
      );
    }
  };

  // CỔ SƯ: Tăng Tiểu Giai (Sơ -> Trung -> Cao -> Đỉnh Phong -> Đại Viên Mãn) rồi mới Đột Phá Lên Chuyển Mới (dùng EXP)!
  const handleEvolveGu = (target: number | 'assist') => {
    const gu = target === 'assist' ? profile.assist_gu : profile.active_gus[target];
    if (!gu) return;
    const curSub = gu.sub_stage || 0;
    if (gu.chuyen >= 10 && curSub >= 4) {
      addToast(`👑 [${gu.name}] đã đạt cảnh giới tối thượng Chuyển 10 • Đại Viên Mãn!`);
      return;
    }
    const maxExp = gu.max_exp || computeGuMaxExp(gu.chuyen, curSub, gu.rarity);
    const curExp = gu.exp || 0;
    if (curExp < maxExp) {
      addToast(`⚠️ Chưa đủ kinh nghiệm để tiến cấp (${curExp}/${maxExp} EXP)! Hãy cho ăn thức ăn ưa thích hoặc Bế Quan Pomodoro!`);
      return;
    }

    const isChuyenBreakthrough = curSub >= 4;
    confetti({ particleCount: isChuyenBreakthrough ? 150 : 75, spread: isChuyenBreakthrough ? 90 : 60, origin: { y: 0.5 } });

    setProfile((prev) => {
      const targetGu = target === 'assist' ? prev.assist_gu : prev.active_gus[target];
      if (!targetGu) return prev;
      const g = { ...targetGu };
      g.current_food_eaten = 0;
      g.level_schema_version = 5;

      if (isChuyenBreakthrough) {
        // Từ Đại Viên Mãn đột phá lên Chuyển tiếp theo!
        g.chuyen = Math.min(10, g.chuyen + 1);
        g.sub_stage = 0;
        g.food_needed_for_evolution = Math.floor(g.food_needed_for_evolution * 1.45) + 3;
        g.exp = 0;
        g.max_exp = computeGuMaxExp(g.chuyen, 0, g.rarity);

        const evoSuffix =
          g.evolution_stage === 2
            ? ' [Tiên Cổ]'
            : g.evolution_stage === 1
            ? ' [Cổ Vương]'
            : '';
        const cleanBase = g.name
          .replace(/\s*\([^)]*\)/g, '')
          .replace(/\s*\[[^\]]*\]/g, '')
          .trim();

        if (cleanBase.includes('Nguyệt Quang') && g.chuyen === 2) {
          g.name = `Nguyệt Mang Cổ (Nhị Chuyển)${evoSuffix}`;
        } else if (cleanBase.includes('Thiết Bì') && g.chuyen === 2) {
          g.name = `Đồng Cốt Cổ (Nhị Chuyển)${evoSuffix}`;
        } else {
          g.name = `${cleanBase} (Chuyển ${g.chuyen})${evoSuffix}`;
        }
        g.atk_bonus += 32;
        g.def_bonus += 24;
        g.hp_bonus += 68;
        addToast(`🔥 ĐẠI ĐỘT PHÁ CỔ TRÙNG! [${g.name}] đã phá kén lên Chuyển ${g.chuyen} (Sơ Giai)!`);
      } else {
        // Tăng tiểu giai đoạn: Sơ Giai -> Trung Giai -> Cao Giai -> Đỉnh Phong -> Đại Viên Mãn
        g.sub_stage = curSub + 1;
        g.food_needed_for_evolution += 2;
        g.exp = 0;
        g.max_exp = computeGuMaxExp(g.chuyen, g.sub_stage, g.rarity);
        g.atk_bonus += 10;
        g.def_bonus += 8;
        g.hp_bonus += 22;
        addToast(
          `⚡ [${g.name}] đã tăng lên Chuyển ${g.chuyen} • ${GU_SUB_STAGES[g.sub_stage]}!`
        );
      }

      if (target === 'assist') {
        return { ...prev, assist_gu: g };
      }
      const gus = [...prev.active_gus];
      gus[target] = g;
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
  const [swapSlotIdx, setSwapSlotIdx] = useState<number | 'assist' | null>(null);

  const FORMATION_SLOTS = [
    { idx: 0, title: 'Tiền Tuyến I', bonus: '+15% DEF • Huyền Giáp', color: 'border-sky-500/45 bg-sky-950/25 text-sky-200' },
    { idx: 1, title: 'Tiền Tuyến II', bonus: '+10% ATK/DEF • Phá Quân', color: 'border-amber-500/45 bg-amber-950/25 text-amber-200' },
    { idx: 2, title: 'Hậu Tuyến I', bonus: '+15% Crit • Linh Xạ', color: 'border-violet-500/45 bg-violet-950/25 text-violet-200' },
    { idx: 3, title: 'Hậu Tuyến II', bonus: '+12% Hồi Phục • Linh Y', color: 'border-emerald-500/45 bg-emerald-950/25 text-emerald-200' },
  ];

  const assistPet = profile.assist_pet || null;
  const assistGu = profile.assist_gu || null;
  const assistUnit = isNguThu ? assistPet : assistGu;
  const assistAura = isNguThu ? getAssistPetAura(assistPet) : null;

  const onFieldUnitNames = isNguThu
    ? profile.active_pets.slice(0, 4).map((p) => p.name || p.species)
    : profile.active_gus.slice(0, 4).map((g) => g.name);
  const assistUnitName = isNguThu
    ? assistPet?.name || assistPet?.species || ''
    : assistGu?.name || '';
  const activeUnitNames = assistUnitName
    ? [...onFieldUnitNames, assistUnitName]
    : onFieldUnitNames;
  const onFieldCombos = new Set(
    resolveAllTeamCombos(onFieldUnitNames, profile.faction).map((c) => c.name)
  );
  const activeCombos = resolveAllTeamCombos(activeUnitNames, profile.faction);
  const activePetBonds = isNguThu ? resolvePetGuardianBonds(activeUnitNames) : [];
  const [showComboCodex, setShowComboCodex] = useState(false);
  const [codexSizeFilter, setCodexSizeFilter] = useState<'ALL' | '2 Cổ' | '3 Cổ'>('ALL');
  const [codexRarityFilter, setCodexRarityFilter] = useState<'ALL' | 'UR' | 'SSR' | 'SR' | 'R'>('ALL');
  const [showAutoSuggest, setShowAutoSuggest] = useState(false);

  // Đề xuất Top 3 đội hình Combo / Hộ Mệnh tối ưu từ tất cả đơn vị đang sở hữu (trên sân + phụ trợ + trong kho)
  const allOwnedForSuggest = isNguThu
    ? [
        ...profile.active_pets,
        ...(profile.assist_pet ? [profile.assist_pet] : []),
        ...(profile.pet_storage || []),
      ].map((p) => ({
        id: p.id,
        name: p.name || p.species,
        rarity: p.rarity,
        atk: p.atk,
        def: p.def,
        hp: p.max_hp,
        cp: Math.floor(p.max_hp / 2 + p.atk * 3 + p.def * 2 + p.spd * 2),
      }))
    : [
        ...profile.active_gus,
        ...(profile.assist_gu ? [profile.assist_gu] : []),
        ...(profile.gu_storage || []),
      ].map((g) => ({
        id: g.id,
        name: g.name,
        rarity: g.rarity,
        atk: g.atk_bonus,
        def: g.def_bonus,
        hp: g.hp_bonus,
        cp: Math.floor(g.hp_bonus / 2 + g.atk_bonus * 3 + g.def_bonus * 2 + g.chuyen * 50),
      }));

  const squadSuggestions = suggestBestComboSquads(allOwnedForSuggest, profile.faction, maxSlots);

  const handleApplySuggestedSquad = (unitIds: string[], comboCount: number, assistId?: string | null) => {
    const cappedUnitIds = unitIds.slice(0, maxSlots);
    const effectiveAssistId = assistUnlocked ? assistId : null;
    const idSet = new Set(cappedUnitIds);
    const takenSet = new Set([...cappedUnitIds, ...(effectiveAssistId ? [effectiveAssistId] : [])]);
    const activePresetIdx = profile.active_squad_preset || 1;
    if (isNguThu) {
      setProfile((prev) => {
        const all = [
          ...prev.active_pets,
          ...(prev.assist_pet ? [prev.assist_pet] : []),
          ...(prev.pet_storage || []),
        ];
        const nextActive = cappedUnitIds
          .map((id) => all.find((u) => u.id === id))
          .filter((u): u is LinhThu => Boolean(u));
        const nextAssist = !assistUnlocked
          ? null
          : effectiveAssistId !== undefined
          ? effectiveAssistId
            ? all.find((u) => u.id === effectiveAssistId) || null
            : null
          : prev.assist_pet && !idSet.has(prev.assist_pet.id)
          ? prev.assist_pet
          : null;
        const excludeIds = nextAssist ? new Set([...takenSet, nextAssist.id]) : takenSet;
        const nextStorage = all.filter((u) => !excludeIds.has(u.id));
        return {
          ...prev,
          active_pets: nextActive,
          assist_pet: nextAssist,
          pet_storage: nextStorage,
          squad_presets: { ...(prev.squad_presets || {}), [activePresetIdx]: nextActive.map((u) => u.id) },
        };
      });
    } else {
      setProfile((prev) => {
        const all = [
          ...prev.active_gus,
          ...(prev.assist_gu ? [prev.assist_gu] : []),
          ...(prev.gu_storage || []),
        ];
        const nextActive = cappedUnitIds
          .map((id) => all.find((u) => u.id === id))
          .filter((u): u is CoTrung => Boolean(u));
        const nextAssist = !assistUnlocked
          ? null
          : effectiveAssistId !== undefined
          ? effectiveAssistId
            ? all.find((u) => u.id === effectiveAssistId) || null
            : null
          : prev.assist_gu && !idSet.has(prev.assist_gu.id)
          ? prev.assist_gu
          : null;
        const excludeIds = nextAssist ? new Set([...takenSet, nextAssist.id]) : takenSet;
        const nextStorage = all.filter((u) => !excludeIds.has(u.id));
        return {
          ...prev,
          active_gus: nextActive,
          assist_gu: nextAssist,
          gu_storage: nextStorage,
          squad_presets: { ...(prev.squad_presets || {}), [activePresetIdx]: nextActive.map((u) => u.id) },
        };
      });
    }
    setShowAutoSuggest(false);
    addToast(
      `✨ Đã tự động xếp đội hình tối ưu vào Đội ${activePresetIdx} (${comboCount} Combo/Liên Kết kích hoạt)!`
    );
  };

  // =========================================================================
  // QUẢN LÝ 3 BỘ ĐỘI HÌNH (ĐỘI 1 CHÍNH • ĐỘI 2 PHỤ • ĐỘI 3 PHỤ)
  // =========================================================================
  const activePreset: 1 | 2 | 3 = profile.active_squad_preset || 1;

  const handleSaveCurrentToPreset = (slotNum: 1 | 2 | 3) => {
    const curIds = isNguThu
      ? profile.active_pets.slice(0, 4).map((p) => p.id)
      : profile.active_gus.slice(0, 4).map((g) => g.id);
    setProfile((prev) => ({
      ...prev,
      active_squad_preset: slotNum,
      squad_presets: { ...(prev.squad_presets || {}), [slotNum]: curIds },
    }));
    addToast(`💾 Đã lưu đội hình hiện tại vào [Đội Hình ${slotNum}]!`);
  };

  const handleSwitchSquadPreset = (targetSlot: 1 | 2 | 3) => {
    if (targetSlot === activePreset) return;
    const curIds = isNguThu
      ? profile.active_pets.slice(0, 4).map((p) => p.id)
      : profile.active_gus.slice(0, 4).map((g) => g.id);

    setProfile((prev) => {
      const nextPresets: Record<number, string[]> = {
        ...(prev.squad_presets || {}),
        [activePreset]: curIds,
      };
      const targetIds = nextPresets[targetSlot];

      if (!targetIds || targetIds.length === 0) {
        // Đội hình phụ chưa có dữ liệu -> khởi tạo bản sao hiện tại để người chơi tùy chỉnh riêng
        nextPresets[targetSlot] = curIds;
        return { ...prev, active_squad_preset: targetSlot, squad_presets: nextPresets };
      }

      if (prev.faction === 'NguThu') {
        const all = [...prev.active_pets, ...(prev.pet_storage || [])];
        const loadedActive = targetIds
          .map((id) => all.find((u) => u.id === id))
          .filter((u): u is LinhThu => Boolean(u))
          .slice(0, maxSlots);
        if (loadedActive.length === 0) {
          return { ...prev, active_squad_preset: targetSlot, squad_presets: nextPresets };
        }
        const activeIdSet = new Set(loadedActive.map((u) => u.id));
        const loadedStorage = all.filter((u) => !activeIdSet.has(u.id));
        return {
          ...prev,
          active_squad_preset: targetSlot,
          squad_presets: nextPresets,
          active_pets: loadedActive,
          pet_storage: loadedStorage,
        };
      } else {
        const all = [...prev.active_gus, ...(prev.gu_storage || [])];
        const loadedActive = targetIds
          .map((id) => all.find((u) => u.id === id))
          .filter((u): u is CoTrung => Boolean(u))
          .slice(0, maxSlots);
        if (loadedActive.length === 0) {
          return { ...prev, active_squad_preset: targetSlot, squad_presets: nextPresets };
        }
        const activeIdSet = new Set(loadedActive.map((u) => u.id));
        const loadedStorage = all.filter((u) => !activeIdSet.has(u.id));
        return {
          ...prev,
          active_squad_preset: targetSlot,
          squad_presets: nextPresets,
          active_gus: loadedActive,
          gu_storage: loadedStorage,
        };
      }
    });
    addToast(`🔄 Đã chuyển sang [Đội Hình ${targetSlot}${targetSlot === 1 ? ' • Chính' : ' • Phụ'}]!`);
  };

  // Tìm xem người chơi có đủ Cổ Trùng (trong sân + kho) để Xếp Nhanh 1 công thức Combo cụ thể không
  const findOwnedSquadForRecipe = (recipe: (typeof GU_COMBO_RECIPES)[number]): string[] | null => {
    const allGus = [...profile.active_gus, ...(profile.gu_storage || [])];
    // Giữ bản mạnh nhất mỗi loài
    const bestByBase = new Map<string, CoTrung>();
    for (const g of allGus) {
      const k = normalizeBaseUnitName(g.name);
      const cp = g.hp_bonus / 2 + g.atk_bonus * 3 + g.def_bonus * 2 + g.chuyen * 50;
      const prev = bestByBase.get(k);
      const prevCp = prev
        ? prev.hp_bonus / 2 + prev.atk_bonus * 3 + prev.def_bonus * 2 + prev.chuyen * 50
        : -1;
      if (!prev || cp > prevCp) bestByBase.set(k, g);
    }
    const unique = Array.from(bestByBase.values()).sort(
      (a, b) =>
        b.hp_bonus / 2 + b.atk_bonus * 3 + b.def_bonus * 2 + b.chuyen * 50 -
        (a.hp_bonus / 2 + a.atk_bonus * 3 + a.def_bonus * 2 + a.chuyen * 50)
    );

    if (recipe.tier === '2 Cổ') {
      for (let i = 0; i < unique.length; i++) {
        for (let j = i + 1; j < unique.length; j++) {
          const joined = `${unique[i].name} ${unique[j].name}`.toLowerCase();
          if (recipe.matches(joined)) {
            const filler = unique.find((_, idx) => idx !== i && idx !== j);
            const picked = filler ? [unique[i], unique[j], filler] : [unique[i], unique[j]];
            return picked.map((u) => u.id);
          }
        }
      }
      return null;
    } else {
      for (let i = 0; i < unique.length; i++) {
        for (let j = i + 1; j < unique.length; j++) {
          for (let k = j + 1; k < unique.length; k++) {
            const joined = `${unique[i].name} ${unique[j].name} ${unique[k].name}`.toLowerCase();
          if (recipe.matches(joined)) {
            return [unique[i].id, unique[j].id, unique[k].id];
          }
        }
      }
    }
    return null;
  }
};

  const getUniqueOwnedPetsSorted = (): LinhThu[] => {
    const allPets = [...profile.active_pets, ...(profile.pet_storage || [])];
    const bestByBase = new Map<string, LinhThu>();
    const petCp = (p: LinhThu) => p.max_hp / 2 + p.atk * 3 + p.def * 2 + p.spd * 2;
    for (const p of allPets) {
      const k = normalizeBaseUnitName(p.name || p.species);
      const prev = bestByBase.get(k);
      if (!prev || petCp(p) > petCp(prev)) bestByBase.set(k, p);
    }
    return Array.from(bestByBase.values()).sort((a, b) => petCp(b) - petCp(a));
  };

  const findOwnedSquadForPetCombo = (recipe: (typeof PET_COMBO_RECIPES)[number]): string[] | null => {
    const unique = getUniqueOwnedPetsSorted();
    const label = (p: LinhThu) => p.name || p.species;
    if (recipe.tier === '2 Cổ') {
      for (let i = 0; i < unique.length; i++) {
        for (let j = i + 1; j < unique.length; j++) {
          const joined = `${label(unique[i])} ${label(unique[j])}`.toLowerCase();
          if (recipe.matches(joined)) {
            const filler = unique.find((_, idx) => idx !== i && idx !== j);
            const picked = filler ? [unique[i], unique[j], filler] : [unique[i], unique[j]];
            return picked.map((u) => u.id);
          }
        }
      }
      return null;
    }
    for (let i = 0; i < unique.length; i++) {
      for (let j = i + 1; j < unique.length; j++) {
        for (let k = j + 1; k < unique.length; k++) {
          const joined = `${label(unique[i])} ${label(unique[j])} ${label(unique[k])}`.toLowerCase();
          if (recipe.matches(joined)) {
            return [unique[i].id, unique[j].id, unique[k].id];
          }
        }
      }
    }
    return null;
  };

  const findOwnedSquadForPetBond = (bondId: string): string[] | null => {
    const unique = getUniqueOwnedPetsSorted();
    const label = (p: LinhThu) => p.name || p.species;
    for (let i = 0; i < unique.length; i++) {
      for (let j = i + 1; j < unique.length; j++) {
        if (resolvePetGuardianBonds([label(unique[i]), label(unique[j])]).some((b) => b.id === bondId)) {
          const filler = unique.find((_, idx) => idx !== i && idx !== j);
          const picked = filler ? [unique[i], unique[j], filler] : [unique[i], unique[j]];
          return picked.map((u) => u.id);
        }
      }
    }
    for (let i = 0; i < unique.length; i++) {
      for (let j = i + 1; j < unique.length; j++) {
        for (let k = j + 1; k < unique.length; k++) {
          if (
            resolvePetGuardianBonds([label(unique[i]), label(unique[j]), label(unique[k])]).some(
              (b) => b.id === bondId
            )
          ) {
            return [unique[i].id, unique[j].id, unique[k].id];
          }
        }
      }
    }
    return null;
  };

  const handleDropOnFormationSlot = (dest: number | 'assist') => {
    if (!dragPayload) return;
    setDragOverTarget(null);
    if (dest === 'assist' && !assistUnlocked) {
      setDragPayload(null);
      addToast(`🔒 Vị Trận Phụ Trợ mở khóa ở ${getSlotUnlockRequirement('assist', profile.faction).label}!`);
      return;
    }
    if (typeof dest === 'number' && dest >= maxSlots) {
      setDragPayload(null);
      addToast(`🔒 Vị Trận ${dest + 1} mở khóa ở ${getSlotUnlockRequirement(dest, profile.faction).label}!`);
      return;
    }
    if (dragPayload.source === 'storage') {
      if (dest === 'assist') handleSwapAssistFromStorage(dragPayload.idx);
      else handleSwapFromStorage(dest, dragPayload.idx);
      setDragPayload(null);
      return;
    }

    if (dragPayload.source === 'active') {
      const fromIdx = dragPayload.idx;
      setDragPayload(null);
      if (dest === fromIdx) return;

      if (dest === 'assist') {
        if (isNguThu) {
          setProfile((prev) => {
            const active = [...prev.active_pets];
            const chosen = active[fromIdx];
            if (!chosen) return prev;
            if (prev.assist_pet) {
              active[fromIdx] = prev.assist_pet;
              return { ...prev, active_pets: active, assist_pet: chosen };
            }
            if (active.length <= 1) return prev;
            active.splice(fromIdx, 1);
            return { ...prev, active_pets: active, assist_pet: chosen };
          });
        } else {
          setProfile((prev) => {
            const active = [...prev.active_gus];
            const chosen = active[fromIdx];
            if (!chosen) return prev;
            if (prev.assist_gu) {
              active[fromIdx] = prev.assist_gu;
              return { ...prev, active_gus: active, assist_gu: chosen };
            }
            if (active.length <= 1) return prev;
            active.splice(fromIdx, 1);
            return { ...prev, active_gus: active, assist_gu: chosen };
          });
        }
        addToast('✨ Đã kéo đồng hành sang Trận Vị Phụ Trợ!');
        return;
      }

      if (isNguThu) {
        if (dest < 0 || dest >= profile.active_pets.length) return;
        setProfile((prev) => {
          const list = [...prev.active_pets];
          [list[fromIdx], list[dest]] = [list[dest], list[fromIdx]];
          return { ...prev, active_pets: list };
        });
      } else {
        if (dest < 0 || dest >= profile.active_gus.length) return;
        setProfile((prev) => {
          const list = [...prev.active_gus];
          [list[fromIdx], list[dest]] = [list[dest], list[fromIdx]];
          return { ...prev, active_gus: list };
        });
      }
      addToast(`⚔️ Đã kéo đổi vị trí sang ${FORMATION_SLOTS[dest]?.title || `Trận ${dest + 1}`}!`);
      return;
    }

    if (dragPayload.source === 'assist' && dest !== 'assist') {
      setDragPayload(null);
      if (isNguThu) {
        setProfile((prev) => {
          const active = [...prev.active_pets];
          const curAssist = prev.assist_pet;
          if (!curAssist) return prev;
          if (dest < active.length) {
            const old = active[dest];
            active[dest] = curAssist;
            return { ...prev, active_pets: active, assist_pet: old };
          }
          active.push(curAssist);
          return { ...prev, active_pets: active, assist_pet: null };
        });
      } else {
        setProfile((prev) => {
          const active = [...prev.active_gus];
          const curAssist = prev.assist_gu;
          if (!curAssist) return prev;
          if (dest < active.length) {
            const old = active[dest];
            active[dest] = curAssist;
            return { ...prev, active_gus: active, assist_gu: old };
          }
          active.push(curAssist);
          return { ...prev, active_gus: active, assist_gu: null };
        });
      }
      addToast(`⚔️ Đã đưa đồng hành từ Phụ Trợ ra ${FORMATION_SLOTS[dest]?.title || `Trận ${dest + 1}`}!`);
    } else {
      setDragPayload(null);
    }
  };

  const handleSwapFromStorage = (slotIdx: number, storageIdx: number) => {
    if (slotIdx >= maxSlots) {
      addToast(`🔒 Vị Trận ${slotIdx + 1} mở khóa ở ${getSlotUnlockRequirement(slotIdx, profile.faction).label}!`);
      return;
    }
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
        } else if (active.length < maxSlots) {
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
        } else if (active.length < maxSlots) {
          active.push(chosen);
          storage.splice(storageIdx, 1);
        }
        return { ...prev, active_gus: active, gu_storage: storage };
      });
      addToast(`🔄 Đã đưa Cổ Trùng vào vị trí ${FORMATION_SLOTS[slotIdx]?.title || slotIdx + 1}!`);
    }
    setSwapSlotIdx(null);
  };

  const handleSwapAssistFromStorage = (storageIdx: number) => {
    if (!assistUnlocked) {
      addToast(`🔒 Vị Trận Phụ Trợ mở khóa ở ${getSlotUnlockRequirement('assist', profile.faction).label}!`);
      return;
    }
    if (isNguThu) {
      setProfile((prev) => {
        const storage = [...(prev.pet_storage || [])];
        const chosen = storage[storageIdx];
        if (!chosen) return prev;
        if (prev.assist_pet) {
          storage[storageIdx] = prev.assist_pet;
        } else {
          storage.splice(storageIdx, 1);
        }
        return { ...prev, assist_pet: chosen, pet_storage: storage };
      });
      addToast('✨ Đã đưa Linh Thú vào Trận Vị Phụ Trợ (buff toàn đội & kích hoạt Trận Pháp)!');
    } else {
      setProfile((prev) => {
        const storage = [...(prev.gu_storage || [])];
        const chosen = storage[storageIdx];
        if (!chosen) return prev;
        if (prev.assist_gu) {
          storage[storageIdx] = prev.assist_gu;
        } else {
          storage.splice(storageIdx, 1);
        }
        return { ...prev, assist_gu: chosen, gu_storage: storage };
      });
      addToast('✨ Đã đưa Cổ Trùng vào Trận Vị Phụ Trợ (kích hoạt & cùng xuất Sát Chiêu hợp kích)!');
    }
    setSwapSlotIdx(null);
  };

  const handleRemoveAssist = () => {
    if (isNguThu) {
      if (!profile.assist_pet) return;
      setProfile((prev) => {
        if (!prev.assist_pet) return prev;
        return {
          ...prev,
          assist_pet: null,
          pet_storage: [prev.assist_pet, ...(prev.pet_storage || [])],
        };
      });
      addToast('📦 Đã cất Linh Thú Phụ Trợ về Kho.');
    } else {
      if (!profile.assist_gu) return;
      setProfile((prev) => {
        if (!prev.assist_gu) return prev;
        return {
          ...prev,
          assist_gu: null,
          gu_storage: [prev.assist_gu, ...(prev.gu_storage || [])],
        };
      });
      addToast('📦 Đã cất Cổ Trùng Phụ Trợ về Kho.');
    }
  };

  // =========================================================================
  // BỘ SƯU TẬP / ĐỒ GIÁM (COLLECTION) — THEO DÕI MỞ KHÓA & THƯỞNG MỞ KHÓA
  // =========================================================================
  const poolForCollection = isNguThu
    ? PET_POOL.map((p) => ({
        key: `pet:${normalizeBaseUnitName(p.name)}`,
        matchKeys: [normalizeBaseUnitName(p.name), normalizeBaseUnitName(p.species)],
        name: p.name,
        rarity: p.rarity,
        subtitle: `Hệ ${p.element} • ${p.skill_name}`,
        lore: p.lore,
        art: getPetArt(p.name),
      }))
    : GU_POOL.map((g) => ({
        key: `gu:${normalizeBaseUnitName(g.name)}`,
        matchKeys: [normalizeBaseUnitName(g.name)],
        name: g.name,
        rarity: g.rarity,
        subtitle: `Chuyển ${g.chuyen} • ${g.skill_name}`,
        lore: g.lore,
        art: getGuArt(g.name),
      }));

  // Tự động đồng bộ mọi Linh Thú / Cổ Trùng đang sở hữu vào Đồ Giám vĩnh viễn
  useEffect(() => {
    const ownedKeys = new Set<string>(profile.unlocked_collection || []);
    const beforeSize = ownedKeys.size;

    const allOwnedPets = [...profile.active_pets, ...(profile.pet_storage || [])];
    for (const p of allOwnedPets) {
      const k1 = normalizeBaseUnitName(p.name);
      const k2 = normalizeBaseUnitName(p.species || p.name);
      for (const tpl of PET_POOL) {
        const tn = normalizeBaseUnitName(tpl.name);
        const ts = normalizeBaseUnitName(tpl.species);
        if (k1 === tn || k2 === ts || k1.includes(ts)) {
          ownedKeys.add(`pet:${tn}`);
        }
      }
    }

    const allOwnedGus = [...profile.active_gus, ...(profile.gu_storage || [])];
    for (const g of allOwnedGus) {
      const kg = normalizeBaseUnitName(g.name);
      for (const tpl of GU_POOL) {
        const tn = normalizeBaseUnitName(tpl.name);
        if (kg === tn) {
          ownedKeys.add(`gu:${tn}`);
        }
      }
      if (kg.includes('đồng cốt')) ownedKeys.add(`gu:${normalizeBaseUnitName('Thiết Bì Cổ')}`);
      if (kg.includes('nguyệt mang') && g.rarity === 'R') {
        ownedKeys.add(`gu:${normalizeBaseUnitName('Nguyệt Quang Cổ')}`);
      }
    }

    if (ownedKeys.size > beforeSize) {
      setProfile((prev) => ({
        ...prev,
        unlocked_collection: Array.from(ownedKeys),
      }));
    }
  }, [
    profile.active_pets,
    profile.pet_storage,
    profile.active_gus,
    profile.gu_storage,
    profile.unlocked_collection,
    setProfile,
  ]);

  const unlockedSet = new Set<string>(profile.unlocked_collection || []);
  const claimedMap = profile.collection_rewards_claimed || {};
  const milestonesClaimed = profile.collection_milestones_claimed || {};

  const getUnlockReward = (rarity: Rarity): { currency: number; tickets: number } => {
    if (rarity === 'UR' || rarity === 'LR') return { currency: 300, tickets: 3 };
    if (rarity === 'SSR') return { currency: 120, tickets: 1 };
    if (rarity === 'SR') return { currency: 60, tickets: 0 };
    return { currency: 30, tickets: 0 };
  };

  const COLLECTION_MILESTONES = [
    { target: 5, currency: 150, tickets: 2, tayTuy: 0, label: 'Mốc 5' },
    { target: 12, currency: 350, tickets: 4, tayTuy: 3, label: 'Mốc 12' },
    { target: 20, currency: 700, tickets: 8, tayTuy: 10, label: 'Mốc 20' },
    { target: 29, currency: 1500, tickets: 15, tayTuy: 25, label: 'Full 29' },
  ];

  const unlockedCount = poolForCollection.filter((c) => unlockedSet.has(c.key)).length;
  const claimableUnits = poolForCollection.filter(
    (c) => unlockedSet.has(c.key) && !claimedMap[c.key]
  );
  const claimableMilestonesCount = COLLECTION_MILESTONES.filter(
    (m) => unlockedCount >= m.target && !milestonesClaimed[m.target]
  ).length;
  const totalUnclaimedCollection = claimableUnits.length + claimableMilestonesCount;
  const currencyName = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';

  const handleClaimUnitUnlock = (key: string, name: string, rarity: Rarity) => {
    if (!unlockedSet.has(key) || claimedMap[key]) return;
    const rw = getUnlockReward(rarity);
    confetti({ particleCount: rarity === 'UR' ? 120 : 55, spread: 70, origin: { y: 0.55 } });
    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach += rw.currency;
      else inv.nguyen_thach += rw.currency;
      return {
        ...prev,
        inventory: inv,
        free_gacha_tickets: (prev.free_gacha_tickets || 0) + rw.tickets,
        collection_rewards_claimed: { ...(prev.collection_rewards_claimed || {}), [key]: true },
      };
    });
    addToast(
      `🎁 Thưởng mở khóa Đồ Giám [${name}]: +${rw.currency} ${currencyName}${
        rw.tickets > 0 ? ` & +${rw.tickets} 🎟️ Vé Quay` : ''
      }!`
    );
  };

  const handleClaimAllUnitUnlocks = () => {
    if (claimableUnits.length === 0) return;
    let totalCur = 0;
    let totalTix = 0;
    const newClaimed: Record<string, boolean> = { ...claimedMap };
    for (const u of claimableUnits) {
      const rw = getUnlockReward(u.rarity);
      totalCur += rw.currency;
      totalTix += rw.tickets;
      newClaimed[u.key] = true;
    }
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.5 } });
    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach += totalCur;
      else inv.nguyen_thach += totalCur;
      return {
        ...prev,
        inventory: inv,
        free_gacha_tickets: (prev.free_gacha_tickets || 0) + totalTix,
        collection_rewards_claimed: newClaimed,
      };
    });
    addToast(
      `🎁 Đã nhận toàn bộ quà mở khóa (${claimableUnits.length} mục): +${totalCur} ${currencyName}${
        totalTix > 0 ? ` & +${totalTix} 🎟️ Vé Quay` : ''
      }!`
    );
  };

  const handleClaimMilestone = (m: (typeof COLLECTION_MILESTONES)[number]) => {
    if (unlockedCount < m.target || milestonesClaimed[m.target]) return;
    confetti({ particleCount: 160, spread: 100, origin: { y: 0.45 } });
    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach += m.currency;
      else inv.nguyen_thach += m.currency;
      let next: PlayerProfile = {
        ...prev,
        inventory: inv,
        free_gacha_tickets: (prev.free_gacha_tickets || 0) + m.tickets,
        collection_milestones_claimed: {
          ...(prev.collection_milestones_claimed || {}),
          [m.target]: true,
        },
      };
      if (m.tayTuy > 0) next = modifyBreakthroughItem(next, 'tay_tuy_linh_dich', m.tayTuy);
      return next;
    });
    addToast(
      `🏆 Nhận thưởng ${m.label} Đồ Giám: +${m.currency} ${currencyName} • +${m.tickets} 🎟️ Vé Quay${
        m.tayTuy > 0 ? ` • +${m.tayTuy} 🌿 Tẩy Tủy` : ''
      }!`
    );
  };

  return (
    <div className="space-y-5">
      {!inspectOnlyId && (
      <>
      {/* Thanh chuyển Tab: Vị Trận & Kho vs Bộ Sưu Tập / Đồ Giám */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/25 bg-black/55 p-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewTab('sanctuary')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition ${
              viewTab === 'sanctuary'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow'
                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            ⚔️ Vị Trận &amp; Kho ({isNguThu ? profile.active_pets.length : profile.active_gus.length}/4)
          </button>
          <button
            type="button"
            onClick={() => setViewTab('collection')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${
              viewTab === 'collection'
                ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow'
                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <span>📖 Đồ Giám Sưu Tầm ({unlockedCount}/{poolForCollection.length})</span>
            {totalUnclaimedCollection > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black animate-pulse">
                +{totalUnclaimedCollection}
              </span>
            )}
          </button>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/60 border border-slate-800 text-xs font-mono font-bold text-amber-200">
          <CurrencyIcon faction={profile.faction} className="w-4 h-4" />
          <span>{isNguThu ? profile.inventory.linh_thach : profile.inventory.nguyen_thach}</span>
        </div>
      </div>

      {/* ================================================================ */}
      {/* TAB BỘ SƯU TẬP / ĐỒ GIÁM (COLLECTION)                            */}
      {/* ================================================================ */}
      {viewTab === 'collection' && (
        <div className="space-y-4">
          {/* Thanh Tiến Độ & Mốc Quà Sưu Tầm */}
          <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-[#0b1318] via-[#0e0b18] to-[#16100a] p-4 space-y-3.5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-amber-200">
                  📖 Đồ Giám {isNguThu ? 'Vạn Thú' : 'Vạn Cổ'} — Đã Mở Khóa {unlockedCount}/{poolForCollection.length}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Mỗi {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} mở khóa lần đầu đều có quà thưởng riêng (kể cả sau này đã Hợp Nhất hoặc Luyện Hóa vẫn giữ trạng thái đã mở khóa!).
                </p>
              </div>
              {claimableUnits.length > 0 && (
                <button
                  type="button"
                  onClick={handleClaimAllUnitUnlocks}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 text-xs font-black shadow-lg animate-pulse transition"
                >
                  🎁 Nhận Tất Cả Quà Mở Khóa ({claimableUnits.length})
                </button>
              )}
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500 transition-all duration-500"
                style={{ width: `${Math.min(100, (unlockedCount / poolForCollection.length) * 100)}%` }}
              />
            </div>

            {/* 4 Mốc Quà Sưu Tầm */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {COLLECTION_MILESTONES.map((m) => {
                const reached = unlockedCount >= m.target;
                const claimed = !!milestonesClaimed[m.target];
                return (
                  <button
                    key={m.target}
                    type="button"
                    disabled={!reached || claimed}
                    onClick={() => handleClaimMilestone(m)}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      claimed
                        ? 'border-emerald-500/35 bg-emerald-950/25 text-emerald-300/75 cursor-default'
                        : reached
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100 shadow-lg animate-pulse cursor-pointer'
                        : 'border-slate-800 bg-black/45 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black">
                      <span>🏆 {m.label}</span>
                      <span>{claimed ? '✅ Đã Nhận' : reached ? '🎁 Nhận!' : `${unlockedCount}/${m.target}`}</span>
                    </div>
                    <div className="text-[10px] mt-1 flex items-center gap-1 flex-wrap text-slate-300">
                      <span className="inline-flex items-center gap-0.5">
                        <CurrencyIcon faction={profile.faction} className="w-3 h-3" />+{m.currency}
                      </span>
                      <span>• +{m.tickets} 🎟️</span>
                      {m.tayTuy > 0 && <span>• +{m.tayTuy} 🌿</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bộ lọc Phẩm Chất */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(['ALL', 'UR', 'SSR', 'SR', 'R'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setCollectionFilter(f)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-black border transition ${
                    collectionFilter === f
                      ? f === 'UR'
                        ? 'badge-ur-crimson'
                        : 'bg-amber-500 text-slate-950 border-amber-300'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {f === 'ALL' ? `Tất Cả (${poolForCollection.length})` : f}
                </button>
              ))}
            </div>
          </div>

          {/* Lưới 29 Linh Thú / Cổ Trùng */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {poolForCollection
              .filter((c) => collectionFilter === 'ALL' || c.rarity === collectionFilter)
              .map((entry) => {
                const isUnlocked = unlockedSet.has(entry.key);
                const isClaimed = !!claimedMap[entry.key];
                const rw = getUnlockReward(entry.rarity);
                return (
                  <div
                    key={entry.key}
                    className={`rounded-xl border p-3 flex flex-col justify-between gap-2 transition ${
                      !isUnlocked
                        ? 'border-slate-800/90 bg-black/55 opacity-70'
                        : entry.rarity === 'UR'
                        ? 'card-ur-glow bg-gradient-to-b from-red-950/70 to-black'
                        : entry.rarity === 'SSR'
                        ? 'border-amber-400/70 bg-gradient-to-b from-amber-950/45 to-black'
                        : entry.rarity === 'SR'
                        ? 'border-purple-500/55 bg-gradient-to-b from-purple-950/40 to-black'
                        : 'border-slate-700 bg-slate-950/75'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[9px] font-black px-1.5 py-0.5 rounded ${getQualityBadgeClass(
                            entry.rarity
                          )}`}
                        >
                          {entry.rarity}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400">
                          {isUnlocked ? (isClaimed ? '✅ Đã Nhận' : '✨ Mới!') : '🔒 Chưa Có'}
                        </span>
                      </div>

                      <div className="w-full aspect-square rounded-xl overflow-hidden border border-white/10 bg-black relative">
                        <img
                          src={entry.art.src}
                          style={{
                            filter: isUnlocked
                              ? entry.art.filter
                              : 'grayscale(1) brightness(0.22) contrast(1.2)',
                          }}
                          alt={entry.name}
                          className="w-full h-full object-cover"
                        />
                        {!isUnlocked && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Lock className="w-7 h-7 text-slate-500/80" />
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="text-xs font-black text-white leading-tight truncate">
                          {entry.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">
                          {entry.subtitle}
                        </div>
                      </div>
                    </div>

                    {isUnlocked ? (
                      isClaimed ? (
                        <div className="w-full py-1 rounded-lg bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold text-center">
                          ✓ Đã Sưu Tầm
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleClaimUnitUnlock(entry.key, entry.name, entry.rarity)}
                          className="w-full py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 text-[10px] font-black flex items-center justify-center gap-1 shadow animate-pulse transition"
                        >
                          <span>🎁 +{rw.currency}</span>
                          <CurrencyIcon faction={profile.faction} className="w-3 h-3" />
                          {rw.tickets > 0 && <span>+{rw.tickets}🎟️</span>}
                        </button>
                      )
                    ) : (
                      <div className="w-full py-1 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-500 text-[10px] font-semibold text-center flex items-center justify-center gap-1">
                        <span>Quà: +{rw.currency}</span>
                        <CurrencyIcon faction={profile.faction} className="w-3 h-3 opacity-60" />
                        {rw.tickets > 0 && <span>+{rw.tickets}🎟️</span>}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {viewTab === 'sanctuary' && (
      <div className="space-y-6">
      {/* ================================================================ */}
      {/* 🏡 ĐỘNG PHỦ NUÔI PET / KHÔNG KHIẾU ĐỘNG THIÊN (INTERACTIVE HOME) */}
      {/* ================================================================ */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl min-h-[430px] flex flex-col justify-between">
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
                {isNguThu ? 'Động Phủ Linh Thú' : 'Không Khiếu Động Thiên'}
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

        {/* Interactive Pets / Gus Standing in Pentagon Formation on the Sanctuary Terrace */}
        <div className="relative z-10 px-4 pb-5 pt-2 flex items-center justify-center">
          {isNguThu ? (
            (() => {
              const terracePets = [
                ...profile.active_pets.map((pet) => ({ pet, isAssist: false })),
                ...(profile.assist_pet ? [{ pet: profile.assist_pet, isAssist: true }] : []),
              ].slice(0, 5);
              if (terracePets.length === 0) {
                return (
                  <p className="text-xs text-slate-300 bg-black/60 px-4 py-2 rounded-xl border border-slate-700 my-16">
                    Động phủ đang trống — hãy vào Tụ Bảo Bồn (Gacha) để triệu hồi Linh Thú!
                  </p>
                );
              }
              const slots = getPentagonSlotPositions(terracePets.length);
              return (
                <div className="relative mx-auto w-full max-w-[740px] h-[340px] sm:h-[360px]">
                  {slots.length >= 3 && (
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
                    >
                      <polygon
                        points={slots.map((s) => `${s.left},${s.top}`).join(' ')}
                        fill="rgba(34,211,238,0.04)"
                        stroke="rgba(34,211,238,0.55)"
                        strokeWidth="0.45"
                        strokeDasharray="1.8 1.4"
                      />
                    </svg>
                  )}
                  {terracePets.map(({ pet, isAssist }, idx) => {
                    const pos = slots[idx] || slots[slots.length - 1];
                    const isHopping = hoppingId === pet.id;
                    const showBubble = activeBubble?.id === pet.id;

                    return (
                      <div
                        key={pet.id}
                        style={{ left: `${pos.left}%`, top: `${pos.top}%`, transform: 'translate(-50%, -50%)' }}
                        className={`absolute flex flex-col items-center group ${showBubble ? 'z-30' : 'z-10'}`}
                      >
                        {showBubble && (
                          <div
                            className={`absolute left-1/2 -translate-x-1/2 z-40 w-max max-w-[230px] px-3 py-2 rounded-xl bg-black/90 border border-cyan-500/55 text-[11px] text-cyan-100 text-center shadow-xl backdrop-blur-md pointer-events-none animate-fade-in ${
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
                            setInspectTarget({ kind: 'pet', pet });
                          }}
                          className={`relative cursor-pointer focus:outline-none ${
                            isHopping ? 'animate-pet-hop' : ''
                          }`}
                          title="Bấm để xem chi tiết, cho ăn & tiến hóa!"
                        >
                          <AnimatedUnitSprite
                            name={pet.name}
                            artSrc={getPetArt(pet.name).src}
                            artFilter={getPetArt(pet.name).filter}
                            element={getUnitFiveElement(pet.name, 'NguThu')}
                            size="md"
                            evolutionStage={pet.evolution_stage || 0}
                          />
                          {isAssist && (
                            <span className="absolute -top-1 -left-1 px-1.5 py-0.5 rounded-full bg-rose-600 border border-rose-300 text-[9px] font-black text-white shadow">
                              ✨ Phụ Trợ
                            </span>
                          )}
                          <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-rose-500/90 text-white text-xs flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition">
                            ❤️
                          </span>
                        </button>

                        <div className="mt-1.5 px-3 py-0.5 rounded-full bg-black/80 border border-white/10 backdrop-blur-md text-center whitespace-nowrap">
                          <span className="text-[11px] font-bold text-white">{pet.name}</span>
                          <span className="text-[10px] text-amber-300 ml-1.5 font-mono">{formatPetRealm(pet.level)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()
          ) : (() => {
            const terraceGus = [
              ...profile.active_gus.map((gu) => ({ gu, isAssist: false })),
              ...(profile.assist_gu ? [{ gu: profile.assist_gu, isAssist: true }] : []),
            ].slice(0, 5);
            if (terraceGus.length === 0) {
              return (
                <p className="text-xs text-slate-300 bg-black/60 px-4 py-2 rounded-xl border border-slate-700 my-16">
                  Không Khiếu đang trống — hãy vào Tụ Bảo Bồn (Gacha) để thỉnh Cổ Trùng!
                </p>
              );
            }
            const slots = getPentagonSlotPositions(terraceGus.length);
            return (
              <div className="relative mx-auto w-full max-w-[740px] h-[340px] sm:h-[360px]">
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
                {terraceGus.map(({ gu, isAssist }, idx) => {
                  const pos = slots[idx] || slots[slots.length - 1];
                  const isHopping = hoppingId === gu.id;
                  const showBubble = activeBubble?.id === gu.id;

                  return (
                    <div
                      key={gu.id}
                      style={{ left: `${pos.left}%`, top: `${pos.top}%`, transform: 'translate(-50%, -50%)' }}
                      className={`absolute flex flex-col items-center group ${showBubble ? 'z-30' : 'z-10'}`}
                    >
                      {showBubble && (
                        <div
                          className={`absolute left-1/2 -translate-x-1/2 z-40 w-max max-w-[230px] px-3 py-2 rounded-xl bg-black/90 border border-purple-500/55 text-[11px] text-purple-100 text-center shadow-xl backdrop-blur-md pointer-events-none ${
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
                          setInspectTarget({ kind: 'gu', gu });
                        }}
                        className={`relative cursor-pointer focus:outline-none ${
                          isHopping ? 'animate-pet-hop' : ''
                        }`}
                        title="Bấm để xem chi tiết, cho ăn & tiến hóa!"
                      >
                        <AnimatedUnitSprite
                          name={gu.name}
                          artSrc={getGuArt(gu.name).src}
                          artFilter={getGuArt(gu.name).filter}
                          element={getUnitFiveElement(gu.name, 'CoSu')}
                          size="md"
                          evolutionStage={gu.evolution_stage || 0}
                        />
                        {isAssist && (
                          <span className="absolute -top-1 -left-1 px-1.5 py-0.5 rounded-full bg-rose-600 border border-rose-300 text-[9px] font-black text-white shadow">
                            ✨ Phụ Trợ
                          </span>
                        )}
                      </button>

                      <div className="mt-1.5 px-3 py-0.5 rounded-full bg-black/80 border border-white/10 backdrop-blur-md text-center whitespace-nowrap">
                        <span className="text-[11px] font-bold text-white">{gu.name}</span>
                        <span className="text-[10px] text-purple-300 ml-1.5 font-mono">
                          Chuyển {gu.chuyen}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      </div>

      {/* ================================================================ */}
      {/* CỘT TRÁI (ĐỘI HÌNH + CHIẾN ĐẤU) & CỘT PHẢI (KHO ĐÃ SỞ HỮU)     */}
      {/* ================================================================ */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7 space-y-5 min-w-0">

      {/* ================================================================ */}
      {/* 1.5. QUẢN LÝ ĐỘI HÌNH 3 TRẬN VỊ & NGŨ HÀNH TƯƠNG KHẮC            */}
      {/* ================================================================ */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#0b1714] via-[#081110] to-[#0a0f14] p-4 space-y-3 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-amber-200 flex items-center gap-2">
              ⚔️ Quản Lý Đội Hình (3 Ra Sân + 1 Trận Vị Phụ Trợ)
            </h3>
            <p className="text-[11px] text-slate-400">
              {isNguThu
                ? '3 Linh Thú ra sân + 1 Linh Thú Phụ Trợ (không ra sân) kích hoạt Trận Pháp / Hộ Mệnh & buff chỉ số toàn đội!'
                : '3 Cổ Trùng ra sân + 1 Cổ Phụ Trợ (không ra sân) kích hoạt & cùng Cổ trên sân xuất Sát Chiêu hợp kích!'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Thanh chuyển 3 Bộ Đội Hình (Chính 1 • Phụ 2 • Phụ 3) */}
            {([1, 2, 3] as const).map((slotNum) => {
              const isCur = activePreset === slotNum;
              const savedLen = profile.squad_presets?.[slotNum]?.length || 0;
              return (
                <button
                  key={slotNum}
                  type="button"
                  onClick={() => handleSwitchSquadPreset(slotNum)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black border transition ${
                    isCur
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 border-amber-200 shadow'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-amber-400/50'
                  }`}
                >
                  {slotNum === 1 ? 'Đội 1 (Chính)' : `Đội ${slotNum} (Phụ)`}
                  {!isCur && savedLen > 0 ? ` • ${savedLen}` : ''}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSaveCurrentToPreset(activePreset)}
              className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] text-emerald-300 font-bold transition"
              title={`Lưu đội hình hiện tại vào Đội ${activePreset}`}
            >
              💾 Lưu Đội {activePreset}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
            {squadSuggestions.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAutoSuggest((v) => !v)}
                className="px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-600/85 to-cyan-600/85 hover:brightness-110 border border-emerald-300/60 text-[11px] text-white font-black shadow transition"
              >
                ✨ {showAutoSuggest ? 'Ẩn Đề Xuất Combo ▲' : 'Đề Xuất Đội Hình Combo Tự Động'}
              </button>
            )}
            {activeCombos.map((c) => {
              const unlockedViaAssist = Boolean(assistUnitName) && !onFieldCombos.has(c.name);
              return (
                <div
                  key={c.name}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-950/70 border border-amber-400/50 text-[11px] text-amber-200 font-bold"
                >
                  <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  <span>{c.name}</span>
                  {unlockedViaAssist && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/25 border border-rose-400/50 text-rose-200">
                      ✨ Phụ Trợ
                    </span>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => setShowComboCodex((v) => !v)}
              className="px-2.5 py-1 rounded-xl bg-purple-950/70 hover:bg-purple-900 border border-purple-400/50 text-[11px] text-purple-200 font-bold transition"
            >
              {isNguThu
                ? `📜 ${
                    showComboCodex
                      ? 'Ẩn Bách Khoa Linh Thú ▲'
                      : `Bách Khoa ${PET_COMBO_RECIPES.length} Trận Pháp & ${PET_GUARDIAN_BOND_CATALOG.length} Liên Kết ▼`
                  }`
                : `📜 ${
                    showComboCodex
                      ? 'Ẩn Bách Khoa Sát Chiêu ▲'
                      : `Xem Toàn Bộ ${GU_COMBO_RECIPES.length} Sát Chiêu Cổ Trùng ▼`
                  }`}
            </button>
          </div>

        {/* Bảng Đề Xuất Đội Hình Combo Tự Động (Top 3 từ các con đang sở hữu) */}
        {showAutoSuggest && squadSuggestions.length > 0 && (
          <div className="rounded-xl border border-emerald-400/50 bg-gradient-to-r from-emerald-950/45 via-[#07151a] to-cyan-950/40 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-black text-emerald-200">
                ✨ Top {squadSuggestions.length} Đội Hình Combo Tối Ưu Nhất Từ Kho Của Bạn
              </div>
              <span className="text-[10px] text-slate-400">
                Tự sắp xếp Tiền Tuyến (Huyền Giáp • Phá Quân) • Hậu Tuyến (Linh Xạ • Linh Y)
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {squadSuggestions.map((rec, rIdx) => (
                <div
                  key={rec.unitIds.join('-')}
                  className="rounded-xl border border-emerald-500/35 bg-black/55 p-3 flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-black text-amber-300">
                        {rIdx === 0 ? '🏆 Đề Xuất #1 (Mạnh Nhất)' : `⭐ Đề Xuất #${rIdx + 1}`}
                      </span>
                      <span className="font-mono text-cyan-300">⚔️ {rec.totalCp} CP</span>
                    </div>
                    <div className="space-y-1">
                      {rec.unitNames.map((nm, uIdx) => {
                        const cls = rec.unitClasses?.[uIdx] || getUnitCombatClass(nm, profile.faction);
                        const cMeta = COMBAT_CLASS_META[cls];
                        const posTag = uIdx <= 1 ? `Tiền ${uIdx + 1}` : `Hậu ${uIdx - 1}`;
                        return (
                          <div key={`${nm}-${uIdx}`} className="text-[11px] text-white font-bold flex items-center gap-1.5">
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded font-mono shrink-0 ${
                                uIdx <= 1
                                  ? 'bg-sky-950/80 border border-sky-500/40 text-sky-200'
                                  : 'bg-purple-950/80 border border-purple-500/40 text-purple-200'
                              }`}
                            >
                              {posTag}
                            </span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded border shrink-0 ${cMeta.badgeClass}`}>
                              {cMeta.icon} {cMeta.name}
                            </span>
                            <span className="truncate">{nm}</span>
                          </div>
                        );
                      })}
                      {rec.assistName && (
                        <div className="text-[11px] text-rose-200 font-bold flex items-center gap-1.5 pt-0.5 border-t border-white/10">
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-950 border border-rose-400/50 text-rose-200 font-mono shrink-0">
                            Phụ Trợ
                          </span>
                          <span className="truncate">{rec.assistName}</span>
                          {rec.assistReason && (
                            <span className="text-[9px] text-amber-300 font-normal truncate ml-auto">
                              {rec.assistReason}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {rec.comboLabels.length > 0 ? (
                        rec.comboLabels.map((lbl) => (
                          <span
                            key={lbl}
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-950/75 border border-amber-400/45 text-amber-200"
                          >
                            🔥 {lbl}
                          </span>
                        ))
                      ) : (
                        <span className="text-[9px] text-slate-400">Đội hình CP cao nhất hiện có</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplySuggestedSquad(rec.unitIds, rec.comboLabels.length, rec.assistId)}
                    className="w-full py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-slate-950 text-[11px] font-black transition"
                  >
                    ⚡ Áp Dụng Đội Hình Này
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bách Khoa Sát Chiêu Hợp Kích Cổ Trùng (Có bộ lọc Combo 2/3 & Tư Chất UR/SSR/SR/R) */}
        {!isNguThu && showComboCodex && (() => {
          const matchesRarityFilter = (r: (typeof GU_COMBO_RECIPES)[number], rf: typeof codexRarityFilter): boolean => {
            if (rf === 'ALL') return true;
            const hay = `${r.id} ${r.requires} ${r.move.name} ${r.move.subtitle}`.toLowerCase();
            if (rf === 'UR') {
              return hay.includes('ur') || hay.includes('túc mệnh') || hay.includes('hỗn độn') || hay.includes('luân hồi');
            }
            if (rf === 'SSR') {
              return (
                hay.includes('ssr') ||
                hay.includes('xuân thu') ||
                hay.includes('toàn lực') ||
                hay.includes('băng phách') ||
                hay.includes('hồng liên') ||
                hay.includes('mộng điệp') ||
                hay.includes('lôi đình')
              );
            }
            if (rf === 'SR') {
              return (
                hay.includes('sr') ||
                hay.includes('nguyệt mang') ||
                hay.includes('tửu trùng') ||
                hay.includes('bích độc') ||
                hay.includes('bạch cốt') ||
                hay.includes('ám ảnh') ||
                hay.includes('thanh liên') ||
                hay.includes('kim cang') ||
                hay.includes('mị điệp')
              );
            }
            // R
            return (
              hay.includes('(r)') ||
              hay.includes('/r') ||
              hay.includes('×r') ||
              hay.includes('nguyệt quang') ||
              hay.includes('thiết bì') ||
              hay.includes('hoa ngọc') ||
              hay.includes('tiểu xà') ||
              hay.includes('hắc trư') ||
              hay.includes('xích viêm') ||
              hay.includes('thanh phong') ||
              hay.includes('băng châm') ||
              hay.includes('thạch bì') ||
              hay.includes('mộc linh') ||
              hay.includes('hắc vụ') ||
              hay.includes('kim nhận')
            );
          };

          const filteredRecipes = GU_COMBO_RECIPES.filter(
            (r) =>
              (codexSizeFilter === 'ALL' || r.tier === codexSizeFilter) &&
              matchesRarityFilter(r, codexRarityFilter)
          );

          return (
            <div className="rounded-xl border border-purple-500/35 bg-black/55 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-black text-purple-200">
                  📜 Bách Khoa Sát Chiêu Hợp Kích ({filteredRecipes.length}/{GU_COMBO_RECIPES.length} chiêu)
                </div>

                {/* Bộ lọc Combo 2 / Combo 3 */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', '2 Cổ', '3 Cổ'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setCodexSizeFilter(sz)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-black border transition ${
                        codexSizeFilter === sz
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-500/50'
                      }`}
                    >
                      {sz === 'ALL' ? 'Tất Cả' : sz === '2 Cổ' ? 'Combo 2 (200 Nộ)' : 'Combo 3 (300 Nộ)'}
                    </button>
                  ))}

                  <span className="text-slate-600 text-[10px]">|</span>

                  {/* Bộ lọc theo Tư Chất UR / SSR / SR / R */}
                  {(['ALL', 'UR', 'SSR', 'SR', 'R'] as const).map((rf) => (
                    <button
                      key={rf}
                      type="button"
                      onClick={() => setCodexRarityFilter(rf)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-black border transition ${
                        codexRarityFilter === rf
                          ? rf === 'UR'
                            ? 'badge-ur-crimson'
                            : 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/50'
                      }`}
                    >
                      {rf === 'ALL' ? 'Mọi Tư Chất' : rf}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                {filteredRecipes.length === 0 ? (
                  <div className="col-span-full text-center text-[11px] text-slate-400 py-4">
                    Không có Sát Chiêu nào khớp bộ lọc hiện tại.
                  </div>
                ) : (
                  filteredRecipes.map((r) => {
                    const isUnlocked = activeCombos.some((ac) => ac.name === r.move.name);
                    const quickSquadIds = !isUnlocked ? findOwnedSquadForRecipe(r) : null;
                    return (
                      <div
                        key={r.id}
                        className={`p-2 rounded-lg border text-[10px] ${
                          isUnlocked
                            ? 'border-amber-400/70 bg-amber-950/35 text-amber-100'
                            : quickSquadIds
                            ? 'border-emerald-500/45 bg-emerald-950/20 text-slate-200'
                            : 'border-slate-800 bg-slate-950/60 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 font-bold">
                          <span className={isUnlocked ? 'text-amber-300' : 'text-purple-200'}>
                            [{r.tier}] {r.move.name}
                          </span>
                          {isUnlocked ? (
                            <span className="text-emerald-400 shrink-0">✅ Đang bật</span>
                          ) : quickSquadIds ? (
                            <button
                              type="button"
                              onClick={() => {
                                handleApplySuggestedSquad(quickSquadIds, 1);
                                addToast(`⚡ Đã xếp nhanh đội hình kích hoạt [${r.move.name}]!`);
                              }}
                              className="px-2 py-0.5 rounded-md bg-gradient-to-r from-emerald-500 to-cyan-400 hover:brightness-110 text-slate-950 text-[9px] font-black shrink-0 shadow transition"
                              title="Click để thay ngay đội hình hiện tại theo Combo này"
                            >
                              ⚡ Xếp Nhanh
                            </button>
                          ) : (
                            <span className="text-[9px] text-slate-500 shrink-0">🔒 Thiếu Cổ</span>
                          )}
                        </div>
                        <div className="text-[9px] text-cyan-300 mt-0.5">Cần: {r.requires}</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">{r.move.desc}</div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })()}

        {/* Bách Khoa Liên Kết & Trận Pháp Linh Thú (Có bộ lọc Tư Chất UR/SSR/SR/R & Xếp Nhanh) */}
        {isNguThu && showComboCodex && (() => {
          const matchesPetComboRarity = (r: (typeof PET_COMBO_RECIPES)[number], rf: typeof codexRarityFilter): boolean => {
            if (rf === 'ALL') return true;
            const hay = `${r.id} ${r.requires} ${r.move.subtitle}`.toLowerCase();
            if (rf === 'UR') return hay.includes('[ur') || hay.includes('tổ long') || hay.includes('niết bàn phượng') || hay.includes('bạch trạch');
            if (rf === 'SSR') return hay.includes('ssr');
            if (rf === 'SR') return hay.includes('sr');
            return hay.includes('×r') || hay.includes('r×r');
          };

          const filteredPetCombos = PET_COMBO_RECIPES.filter((r) => matchesPetComboRarity(r, codexRarityFilter));
          const filteredPetBonds = PET_GUARDIAN_BOND_CATALOG.filter(
            (b) => codexRarityFilter === 'ALL' || b.rarityTags.includes(codexRarityFilter)
          );

          return (
            <div className="rounded-xl border border-emerald-500/35 bg-black/55 p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-black text-emerald-200">
                  📜 Bách Khoa Liên Kết &amp; Trận Pháp Linh Thú ({filteredPetCombos.length} Trận Pháp • {filteredPetBonds.length} Liên Kết)
                </div>

                {/* Bộ lọc theo Tư Chất UR / SSR / SR / R */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', 'UR', 'SSR', 'SR', 'R'] as const).map((rf) => (
                    <button
                      key={rf}
                      type="button"
                      onClick={() => setCodexRarityFilter(rf)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-black border transition ${
                        codexRarityFilter === rf
                          ? rf === 'UR'
                            ? 'badge-ur-crimson'
                            : 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/50'
                      }`}
                    >
                      {rf === 'ALL' ? 'Mọi Tư Chất' : rf}
                    </button>
                  ))}
                </div>
              </div>

              {/* Phần 1: Trận Pháp Hợp Kích Linh Thú */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-black text-amber-300 uppercase tracking-wider">
                  🔥 Trận Pháp Hợp Kích Toàn Sân ({filteredPetCombos.length}/{PET_COMBO_RECIPES.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                  {filteredPetCombos.length === 0 ? (
                    <div className="col-span-full text-center text-[11px] text-slate-400 py-3">
                      Không có Trận Pháp nào khớp bộ lọc tư chất hiện tại.
                    </div>
                  ) : (
                    filteredPetCombos.map((r) => {
                      const isUnlocked = activeCombos.some((ac) => ac.name === r.move.name);
                      const quickSquadIds = !isUnlocked ? findOwnedSquadForPetCombo(r) : null;
                      const tierLabel = r.tier === '3 Cổ' ? '3 Thú' : '2 Thú';
                      return (
                        <div
                          key={r.id}
                          className={`p-2 rounded-lg border text-[10px] ${
                            isUnlocked
                              ? 'border-amber-400/70 bg-amber-950/35 text-amber-100'
                              : quickSquadIds
                              ? 'border-emerald-500/45 bg-emerald-950/20 text-slate-200'
                              : 'border-slate-800 bg-slate-950/60 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5 font-bold">
                            <span className={isUnlocked ? 'text-amber-300' : 'text-purple-200'}>
                              [{tierLabel}] {r.move.name}
                            </span>
                            {isUnlocked ? (
                              <span className="text-emerald-400 shrink-0">✅ Đang bật</span>
                            ) : quickSquadIds ? (
                              <button
                                type="button"
                                onClick={() => {
                                  handleApplySuggestedSquad(quickSquadIds, 1);
                                  addToast(`⚡ Đã xếp nhanh đội hình kích hoạt [${r.move.name}]!`);
                                }}
                                className="px-2 py-0.5 rounded-md bg-gradient-to-r from-emerald-500 to-cyan-400 hover:brightness-110 text-slate-950 text-[9px] font-black shrink-0 shadow transition"
                                title="Click để thay ngay đội hình hiện tại theo Trận Pháp này"
                              >
                                ⚡ Xếp Nhanh
                              </button>
                            ) : (
                              <span className="text-[9px] text-slate-500 shrink-0">🔒 Thiếu Thú</span>
                            )}
                          </div>
                          <div className="text-[9px] text-cyan-300 mt-0.5">Cần: {r.requires}</div>
                          <div className="text-[9px] text-slate-400 mt-0.5">{r.move.desc}</div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Phần 2: 12 Liên Kết Hộ Mệnh Linh Thú */}
              <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                <div className="text-[10px] font-black text-emerald-300 uppercase tracking-wider">
                  🛡️ Liên Kết Hộ Mệnh Nội Tại ({filteredPetBonds.length}/{PET_GUARDIAN_BOND_CATALOG.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                  {filteredPetBonds.length === 0 ? (
                    <div className="col-span-full text-center text-[11px] text-slate-400 py-3">
                      Không có Liên Kết Hộ Mệnh nào khớp bộ lọc tư chất hiện tại.
                    </div>
                  ) : (
                    filteredPetBonds.map((bond) => {
                      const isActive = activePetBonds.some((b) => b.id === bond.id);
                      const quickSquadIds = !isActive ? findOwnedSquadForPetBond(bond.id) : null;
                      return (
                        <div
                          key={bond.id}
                          className={`p-2 rounded-lg border text-[10px] ${
                            isActive
                              ? 'border-emerald-400/70 bg-emerald-950/35 text-emerald-100'
                              : quickSquadIds
                              ? 'border-cyan-500/45 bg-cyan-950/20 text-slate-200'
                              : 'border-slate-800 bg-slate-950/60 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5 font-bold">
                            <span className={isActive ? 'text-emerald-200' : 'text-amber-200'}>
                              {bond.icon} {bond.name}
                            </span>
                            {isActive ? (
                              <span className="text-emerald-400 shrink-0">✅ Đang bật</span>
                            ) : quickSquadIds ? (
                              <button
                                type="button"
                                onClick={() => {
                                  handleApplySuggestedSquad(quickSquadIds, 1);
                                  addToast(`⚡ Đã xếp nhanh đội hình kích hoạt [${bond.name}]!`);
                                }}
                                className="px-2 py-0.5 rounded-md bg-gradient-to-r from-emerald-500 to-cyan-400 hover:brightness-110 text-slate-950 text-[9px] font-black shrink-0 shadow transition"
                                title="Click để thay ngay đội hình hiện tại kích hoạt Liên Kết này"
                              >
                                ⚡ Xếp Nhanh
                              </button>
                            ) : (
                              <span className="text-[9px] text-slate-500 shrink-0">🔒 Thiếu Thú</span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/50 text-amber-300">
                              {bond.statSummary}
                            </span>
                            <span className="text-[9px] text-cyan-300">Cần: {bond.requirementText}</span>
                          </div>
                          <div className="text-[9px] text-slate-400 mt-0.5">{bond.skillUpgradeText}</div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })()}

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {FORMATION_SLOTS.map((slot) => {
            const isLocked = slot.idx >= maxSlots;
            const reqInfo = getSlotUnlockRequirement(slot.idx, profile.faction);
            const unit = !isLocked
              ? isNguThu
                ? profile.active_pets[slot.idx]
                : profile.active_gus[slot.idx]
              : undefined;
            const el = unit ? getUnitFiveElement(unit.name, profile.faction) : null;
            const elMeta = el ? FIVE_ELEMENT_META[el] : null;
            const clsMeta = unit ? COMBAT_CLASS_META[getUnitCombatClass(unit.name, profile.faction)] : null;
            const storageCount = isNguThu ? (profile.pet_storage || []).length : (profile.gu_storage || []).length;
            const isDropHighlight = !isLocked && dragOverTarget === slot.idx;

            return (
              <div
                key={slot.idx}
                draggable={!isLocked && Boolean(unit)}
                onDragStart={() => {
                  if (!isLocked && unit) setDragPayload({ source: 'active', idx: slot.idx });
                }}
                onDragEnd={() => {
                  setDragPayload(null);
                  setDragOverTarget(null);
                }}
                onDragOver={(e) => {
                  if (isLocked || !dragPayload) return;
                  e.preventDefault();
                  if (dragOverTarget !== slot.idx) setDragOverTarget(slot.idx);
                }}
                onDragLeave={() => {
                  if (dragOverTarget === slot.idx) setDragOverTarget(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!isLocked) handleDropOnFormationSlot(slot.idx);
                }}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition ${
                  isLocked
                    ? 'border-slate-700/70 bg-slate-950/75 text-slate-400 opacity-75'
                    : slot.color
                } ${
                  isDropHighlight ? 'ring-2 ring-amber-300 scale-[1.02] shadow-lg shadow-amber-500/25' : ''
                } ${!isLocked && unit ? 'cursor-grab active:cursor-grabbing' : ''}`}
              >
                <div className="flex items-center justify-between text-[11px] gap-1">
                  <span className="font-black uppercase tracking-wider truncate">
                    {slot.idx + 1}. {slot.title}
                  </span>
                  <span className="text-[9px] opacity-85 font-mono shrink-0">{slot.bonus}</span>
                </div>

                {isLocked ? (
                  <div className="h-[60px] rounded-lg border border-dashed border-slate-700 bg-black/45 flex items-center justify-center gap-1.5 px-2 text-center text-[11px] font-bold text-amber-300/90">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Mở khóa ở {reqInfo.label}</span>
                  </div>
                ) : unit ? (
                  <button
                    type="button"
                    onClick={() =>
                      setInspectTarget(
                        isNguThu
                          ? { kind: 'pet', pet: unit as LinhThu }
                          : { kind: 'gu', gu: unit as CoTrung }
                      )
                    }
                    className="w-full text-left flex items-center gap-2.5 bg-black/45 hover:bg-black/65 p-2 rounded-lg border border-white/10 hover:border-amber-400/50 transition cursor-pointer"
                    title="Nhấn để xem chi tiết, cho ăn & tiến hóa • Kéo thẻ để đổi vị trí"
                  >
                    <div className="w-11 h-11 rounded-lg overflow-hidden border border-white/20 shrink-0 bg-black">
                      <img
                        src={(isNguThu ? getPetArt(unit.name) : getGuArt(unit.name)).src}
                        alt={unit.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white truncate">{unit.name}</div>
                      <div className="flex items-center gap-1 flex-wrap mt-0.5">
                        {unit.is_special_reincarnated && (
                          <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-amber-200">
                            ⏳ {unit.special_class_label || 'Nghịch Chuyển'}
                          </span>
                        )}
                        {clsMeta && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${clsMeta.badgeClass}`}>
                            {clsMeta.icon} {clsMeta.name}
                          </span>
                        )}
                        {elMeta && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${elMeta.badgeClass}`}>
                            {elMeta.icon} {elMeta.label}
                          </span>
                        )}
                        <span className="text-[9px] text-amber-300 font-mono">{unit.rarity}</span>
                      </div>
                    </div>
                  </button>
                ) : (
                  <div className="h-[60px] rounded-lg border border-dashed border-white/20 bg-black/30 flex items-center justify-center text-[11px] text-slate-400">
                    Kéo thả vào đây
                  </div>
                )}

                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 select-none">
                    {isLocked ? (
                      <>
                        <Lock className="w-3 h-3 text-slate-500" />
                        Chưa mở khóa
                      </>
                    ) : (
                      <>
                        <GripVertical className="w-3.5 h-3.5 text-amber-300/80" />
                        Kéo đổi vị trí
                      </>
                    )}
                  </span>

                  <button
                    type="button"
                    disabled={isLocked || storageCount === 0}
                    onClick={() => setSwapSlotIdx(swapSlotIdx === slot.idx ? null : slot.idx)}
                    className="px-2.5 py-1 rounded-lg bg-black/60 hover:bg-amber-500/25 border border-white/20 text-[10px] font-bold flex items-center gap-1 disabled:opacity-35 transition"
                  >
                    <Repeat className="w-3 h-3" />
                    {isLocked ? 'Khóa' : `Đổi (${storageCount})`}
                  </button>
                </div>
              </div>
            );
          })}

          {/* Ô Trận Vị Phụ Trợ (Không Ra Sân) */}
          {(() => {
            const storageCount = isNguThu ? (profile.pet_storage || []).length : (profile.gu_storage || []).length;
            const reqAssist = getSlotUnlockRequirement('assist', profile.faction);
            const activeAssist = assistUnlocked ? assistUnit : null;
            const el = activeAssist ? getUnitFiveElement(activeAssist.name, profile.faction) : null;
            const elMeta = el ? FIVE_ELEMENT_META[el] : null;
            const isDropAssist = assistUnlocked && dragOverTarget === 'assist';
            return (
              <div
                draggable={assistUnlocked && Boolean(activeAssist)}
                onDragStart={() => {
                  if (assistUnlocked && activeAssist) setDragPayload({ source: 'assist' });
                }}
                onDragEnd={() => {
                  setDragPayload(null);
                  setDragOverTarget(null);
                }}
                onDragOver={(e) => {
                  if (!assistUnlocked || !dragPayload) return;
                  e.preventDefault();
                  if (dragOverTarget !== 'assist') setDragOverTarget('assist');
                }}
                onDragLeave={() => {
                  if (dragOverTarget === 'assist') setDragOverTarget(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (assistUnlocked) handleDropOnFormationSlot('assist');
                }}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition ${
                  !assistUnlocked
                    ? 'border-slate-700/70 bg-slate-950/75 text-slate-400 opacity-75'
                    : 'border-rose-500/50 bg-gradient-to-br from-rose-950/35 via-[#140b16] to-amber-950/20 text-rose-200'
                } ${
                  isDropAssist ? 'ring-2 ring-amber-300 scale-[1.02] shadow-lg shadow-rose-500/25' : ''
                } ${assistUnlocked && activeAssist ? 'cursor-grab active:cursor-grabbing' : ''}`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span className={`font-black uppercase tracking-wider ${assistUnlocked ? 'text-rose-200' : 'text-slate-300'}`}>
                    ✨ Trận Phụ Trợ
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/60 border border-rose-400/40 text-amber-200 font-bold">
                    Không Ra Sân
                  </span>
                </div>

                {!assistUnlocked ? (
                  <div className="h-[60px] rounded-lg border border-dashed border-slate-700 bg-black/45 flex items-center justify-center gap-1.5 px-2 text-center text-[11px] font-bold text-amber-300/90">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Mở khóa ở {reqAssist.label}</span>
                  </div>
                ) : activeAssist ? (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setInspectTarget(
                          isNguThu
                            ? { kind: 'pet', pet: activeAssist as LinhThu }
                            : { kind: 'gu', gu: activeAssist as CoTrung }
                        )
                      }
                      className="w-full text-left flex items-center gap-2.5 bg-black/45 hover:bg-black/65 p-2 rounded-lg border border-rose-400/25 hover:border-amber-400/50 transition cursor-pointer"
                      title="Nhấn để xem chi tiết, cho ăn & tiến hóa • Kéo để đổi vị trí"
                    >
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-rose-400/40 shrink-0 bg-black">
                        <img
                          src={(isNguThu ? getPetArt(activeAssist.name) : getGuArt(activeAssist.name)).src}
                          alt={activeAssist.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">{activeAssist.name}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {elMeta && (
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${elMeta.badgeClass}`}>
                              {elMeta.icon} Hệ {elMeta.label}
                            </span>
                          )}
                          <span className="text-[9px] text-amber-300 font-mono">{activeAssist.rarity}</span>
                        </div>
                      </div>
                    </button>
                    <div className="text-[10px] font-semibold text-amber-200/95 bg-black/40 px-2 py-1 rounded border border-amber-500/25 truncate" title={isNguThu ? assistAura?.summary : 'Hợp kích cùng Cổ trên sân khi tung Sát Chiêu'}>
                      {isNguThu
                        ? `🔮 Aura: ${assistAura?.summary}`
                        : '⚡ Cộng Hưởng Sát Chiêu cùng Cổ trên sân'}
                    </div>
                  </div>
                ) : (
                  <div className="h-[60px] rounded-lg border border-dashed border-rose-400/35 bg-black/35 flex flex-col items-center justify-center px-2 text-center text-[10px] text-rose-200/80">
                    <span>{isNguThu ? 'Kéo Linh Thú vào để buff Aura' : 'Kéo Cổ Trùng vào kích Sát Chiêu'}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-1.5">
                  {!assistUnlocked ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                      <Lock className="w-3 h-3 text-slate-500" />
                      Chưa mở khóa
                    </span>
                  ) : activeAssist ? (
                    <button
                      type="button"
                      onClick={handleRemoveAssist}
                      className="px-2 py-1 rounded-lg bg-black/50 hover:bg-rose-900/60 border border-rose-400/30 text-[10px] font-bold text-rose-200 transition"
                      title="Tháo về Kho"
                    >
                      Tháo
                    </button>
                  ) : (
                    <span className="text-[9px] text-slate-400">Hỗ Trợ Hậu Tuyến</span>
                  )}

                  <button
                    type="button"
                    disabled={!assistUnlocked || storageCount === 0}
                    onClick={() => setSwapSlotIdx(swapSlotIdx === 'assist' ? null : 'assist')}
                    className="px-2.5 py-1 rounded-lg bg-black/60 hover:bg-rose-500/25 border border-rose-400/35 text-[10px] font-bold flex items-center gap-1 disabled:opacity-35 transition"
                  >
                    <Repeat className="w-3 h-3" />
                    {!assistUnlocked
                      ? 'Khóa'
                      : activeAssist
                      ? `Đổi (${storageCount})`
                      : `Gắn từ Kho (${storageCount})`}
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Ngăn chọn từ Kho Lưu Trữ */}
        {swapSlotIdx !== null && (
          <div className="rounded-xl border border-amber-400/40 bg-black/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-200">
                Chọn {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} từ Kho đưa vào{' '}
                {swapSlotIdx === 'assist'
                  ? 'Trận Vị Phụ Trợ (Không Ra Sân)'
                  : FORMATION_SLOTS[swapSlotIdx]?.title}
                :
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
                  onClick={() =>
                    swapSlotIdx === 'assist'
                      ? handleSwapAssistFromStorage(sIdx)
                      : handleSwapFromStorage(swapSlotIdx, sIdx)
                  }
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

      {/* Ghi chú thao tác gọn gàng ở cột trái */}
      <div className="rounded-2xl border border-amber-500/20 bg-black/45 px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <span>
          💡 <strong>Kéo thả</strong> thẻ trên Vị Trận hoặc từ Kho bên phải để đổi vị trí. Nhấn vào từng {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} để <strong>Cho Ăn &amp; Tiến Hóa</strong>!
        </span>
      </div>

        </div>

        {/* ================================================================ */}
        {/* 3. TOÀN BỘ KHO LINH THÚ / CỔ TRÙNG ĐÃ SỞ HỮU (ĐẶT BÊN PHẢI)     */}
        {/* ================================================================ */}
        <div className="xl:col-span-5 xl:sticky xl:top-2 min-w-0">
          {(() => {
            const petList = profile.pet_storage || [];
            const guList = profile.gu_storage || [];
            const totalBench = isNguThu ? petList.length : guList.length;

            const filteredPets = petList
              .map((pet, origIdx) => ({ pet, origIdx }))
              .filter(({ pet }) => storageRarityFilter === 'ALL' || (pet.rarity || 'R') === storageRarityFilter);
            const filteredGus = guList
              .map((gu, origIdx) => ({ gu, origIdx }))
              .filter(({ gu }) => storageRarityFilter === 'ALL' || (gu.rarity || 'R') === storageRarityFilter);

            return (
              <div className="rounded-2xl border border-slate-700/80 bg-[#081210]/95 p-4 space-y-3 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-amber-200 flex items-center gap-2">
                      📦 Kho {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} Đã Sở Hữu ({totalBench})
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Màu viền theo <strong>Tư Chất Hiện Tại</strong>:{' '}
                      <span className="text-red-400 font-bold">Đỏ UR</span> •{' '}
                      <span className="text-amber-300 font-bold">Vàng SSR</span> •{' '}
                      <span className="text-purple-300 font-bold">Tím SR</span> •{' '}
                      <span className="text-slate-300 font-bold">Xám R</span>.
                    </p>
                  </div>
                  {totalBench > 0 && (
                    <button
                      type="button"
                      onClick={requestRefineAllDuplicateRS}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-950/75 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-[10px] font-bold flex items-center gap-1 transition"
                      title="Tự động giữ lại 1 con mỗi loài và luyện hóa toàn bộ bản sao R/SR dư thành thức ăn & nguyên liệu"
                    >
                      🔥 Luyện Nhanh R/SR Dư
                    </button>
                  )}
                </div>

                {/* Bộ lọc Tư Chất trong Kho */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', 'UR', 'SSR', 'SR', 'R'] as const).map((rf) => (
                    <button
                      key={rf}
                      type="button"
                      onClick={() => setStorageRarityFilter(rf)}
                      className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black border transition ${
                        storageRarityFilter === rf
                          ? rf === 'UR'
                            ? 'badge-ur-crimson'
                            : 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-amber-500/50'
                      }`}
                    >
                      {rf === 'ALL' ? `Tất Cả (${totalBench})` : rf}
                    </button>
                  ))}
                </div>

                {totalBench === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-800 bg-black/35 p-5 text-center text-xs text-slate-400">
                    Kho dự bị đang trống — tất cả {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} của bạn đang đứng ở đội hình xuất chiến bên trái (hoặc vào <strong>Tụ Bảo Bồn</strong> để triệu hồi thêm!).
                  </div>
                ) : isNguThu ? (
                  <div className="space-y-2.5 max-h-[68vh] overflow-y-auto pr-1">
                    {filteredPets.length === 0 ? (
                      <div className="text-center text-xs text-slate-400 py-6">
                        Không có Linh Thú nào thuộc phẩm {storageRarityFilter} trong kho.
                      </div>
                    ) : (
                      filteredPets.map(({ pet, origIdx }) => {
                        const art = getPetArt(pet.name, pet.evolution_stage);
                        const el = getUnitFiveElement(pet.name, 'NguThu');
                        const elMeta = FIVE_ELEMENT_META[el];
                        const clsMeta = COMBAT_CLASS_META[getUnitCombatClass(pet.species || pet.name, 'NguThu')];
                        const baseKey = normalizeBaseUnitName(pet.species || pet.name);
                        const otherDupCount = petList.filter(
                          (s, i) => i !== origIdx && normalizeBaseUnitName(s.species || s.name) === baseKey
                        ).length;
                        const nextQ = advanceQuality(pet.rarity, pet.quality_plus);
                        const baseRarity = getBaseUnitRarity(pet.species || pet.name, 'NguThu', pet.rarity);
                        const currentRarity: Rarity = pet.rarity || 'R';
                        const unitCp = Math.round(pet.atk * 3 + pet.def * 2 + pet.max_hp / 2 + pet.spd * 2);
                        const isMenuOpen = storageSlotMenuId === pet.id;
                        return (
                          <div
                            key={pet.id}
                            draggable
                            onDragStart={() => setDragPayload({ source: 'storage', idx: origIdx })}
                            onDragEnd={() => {
                              setDragPayload(null);
                              setDragOverTarget(null);
                            }}
                            className={`rounded-xl border p-2.5 space-y-2 transition cursor-grab active:cursor-grabbing ${getBaseBorderClass(currentRarity)}`}
                          >
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => setInspectTarget({ kind: 'pet', pet })}
                                className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer hover:brightness-110 transition"
                                title="Nhấn để xem chi tiết & nâng cấp"
                              >
                                <div className={`relative w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-black ${getBasePortraitBorderClass(currentRarity)}`}>
                                  <img
                                    src={art.src}
                                    style={art.filter ? { filter: art.filter } : undefined}
                                    alt={pet.name}
                                    className="w-full h-full object-cover"
                                  />
                                  <span
                                    className={`absolute top-0.5 left-0.5 text-[8px] font-black px-1 rounded shadow ${getQualityBadgeClass(currentRarity)}`}
                                  >
                                    {formatQualityLabel(currentRarity, pet.quality_plus)}
                                  </span>
                                </div>
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-xs font-extrabold text-white truncate">{pet.name}</span>
                                    <span className="text-[10px] font-mono font-bold text-amber-300 shrink-0">⚔️ {unitCp}</span>
                                  </div>
                                  <div className="text-[10px] text-slate-300 font-medium truncate">
                                    {formatPetRealm(pet.level)} • +{pet.atk} ATK
                                  </div>
                                  <div className="flex items-center gap-1 flex-wrap">
                                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${clsMeta.badgeClass}`}>
                                      {clsMeta.icon} {clsMeta.name}
                                    </span>
                                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${elMeta.badgeClass}`}>
                                      {elMeta.icon} {elMeta.label}
                                    </span>
                                    {currentRarity !== baseRarity && (
                                      <span className="text-[8px] font-bold px-1 py-0.2 rounded bg-black/70 border border-slate-600 text-slate-300">
                                        Gốc {baseRarity}
                                      </span>
                                    )}
                                    {otherDupCount > 0 && !nextQ.isMax && (
                                      <span className="text-[8px] font-black px-1 py-0.2 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200">
                                        ✨ x{otherDupCount}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => setStorageSlotMenuId(isMenuOpen ? null : pet.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-cyan-950/75 hover:bg-cyan-900 border border-cyan-400/50 text-cyan-200 text-[10px] font-black shrink-0 transition"
                              >
                                {isMenuOpen ? 'Đóng ▲' : 'Ra Trận ▾'}
                              </button>
                            </div>

                            {isMenuOpen && (
                              <div className="grid grid-cols-5 gap-1 pt-1.5 border-t border-white/10">
                                {[0, 1, 2, 3].map((slotIdx) => {
                                  const locked = slotIdx >= maxSlots;
                                  const req = getSlotUnlockRequirement(slotIdx, profile.faction);
                                  return (
                                    <button
                                      key={slotIdx}
                                      type="button"
                                      disabled={locked}
                                      title={locked ? `Mở khóa ở ${req.label}` : `Đưa vào Trận ${slotIdx + 1}`}
                                      onClick={() => {
                                        handleSwapFromStorage(slotIdx, origIdx);
                                        setStorageSlotMenuId(null);
                                      }}
                                      className={`py-1 rounded-md border text-[10px] font-bold transition ${
                                        locked
                                          ? 'bg-slate-900/70 border-slate-700/60 text-slate-500 cursor-not-allowed'
                                          : 'bg-cyan-950/80 hover:bg-cyan-700/70 border-cyan-500/45 text-cyan-100'
                                      }`}
                                    >
                                      {locked ? `🔒 T${slotIdx + 1}` : `Trận ${slotIdx + 1}`}
                                    </button>
                                  );
                                })}
                                <button
                                  type="button"
                                  disabled={!assistUnlocked}
                                  title={
                                    !assistUnlocked
                                      ? `Mở khóa ở ${getSlotUnlockRequirement('assist', profile.faction).label}`
                                      : 'Đưa vào Trận Vị Phụ Trợ'
                                  }
                                  onClick={() => {
                                    handleSwapAssistFromStorage(origIdx);
                                    setStorageSlotMenuId(null);
                                  }}
                                  className={`py-1 rounded-md border text-[10px] font-bold transition ${
                                    !assistUnlocked
                                      ? 'bg-slate-900/70 border-slate-700/60 text-slate-500 cursor-not-allowed'
                                      : 'bg-rose-950/80 hover:bg-rose-700/70 border-rose-500/50 text-rose-100'
                                  }`}
                                >
                                  {assistUnlocked ? '✨ Phụ' : '🔒 Phụ'}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[68vh] overflow-y-auto pr-1">
                    {filteredGus.length === 0 ? (
                      <div className="text-center text-xs text-slate-400 py-6">
                        Không có Cổ Trùng nào thuộc phẩm {storageRarityFilter} trong kho.
                      </div>
                    ) : (
                      filteredGus.map(({ gu, origIdx }) => {
                        const art = getGuArt(gu.name, gu.evolution_stage);
                        const el = getUnitFiveElement(gu.name, 'CoSu');
                        const elMeta = FIVE_ELEMENT_META[el];
                        const clsMeta = COMBAT_CLASS_META[getUnitCombatClass(gu.name, 'CoSu')];
                        const baseKey = normalizeBaseUnitName(gu.name);
                        const otherDupCount = guList.filter(
                          (s, i) => i !== origIdx && normalizeBaseUnitName(s.name) === baseKey
                        ).length;
                        const nextQ = advanceQuality(gu.rarity, gu.quality_plus);
                        const baseRarity = getBaseUnitRarity(gu.name, 'CoSu', gu.rarity);
                        const currentRarity: Rarity = gu.rarity || 'R';
                        const unitCp = Math.round(gu.atk_bonus * 3 + gu.def_bonus * 2 + gu.hp_bonus / 2);
                        const isMenuOpen = storageSlotMenuId === gu.id;
                        return (
                          <div
                            key={gu.id}
                            draggable
                            onDragStart={() => setDragPayload({ source: 'storage', idx: origIdx })}
                            onDragEnd={() => {
                              setDragPayload(null);
                              setDragOverTarget(null);
                            }}
                            className={`rounded-xl border p-2.5 space-y-2 transition cursor-grab active:cursor-grabbing ${getBaseBorderClass(currentRarity)}`}
                          >
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => setInspectTarget({ kind: 'gu', gu })}
                                className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer hover:brightness-110 transition"
                                title="Nhấn để xem chi tiết & nâng cấp"
                              >
                                <div className={`relative w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-black ${getBasePortraitBorderClass(currentRarity)}`}>
                                  <img
                                    src={art.src}
                                    style={art.filter ? { filter: art.filter } : undefined}
                                    alt={gu.name}
                                    className="w-full h-full object-cover"
                                  />
                                  <span
                                    className={`absolute top-0.5 left-0.5 text-[8px] font-black px-1 rounded shadow ${getQualityBadgeClass(currentRarity)}`}
                                  >
                                    {formatQualityLabel(currentRarity, gu.quality_plus)}
                                  </span>
                                </div>
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-xs font-extrabold text-white truncate">{gu.name}</span>
                                    <span className="text-[10px] font-mono font-bold text-amber-300 shrink-0">⚔️ {unitCp}</span>
                                  </div>
                                  <div className="text-[10px] text-slate-300 font-medium truncate">
                                    Chuyển {gu.chuyen} • {GU_SUB_STAGES[gu.sub_stage || 0]} • +{gu.atk_bonus} ATK
                                  </div>
                                  <div className="flex items-center gap-1 flex-wrap">
                                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${clsMeta.badgeClass}`}>
                                      {clsMeta.icon} {clsMeta.name}
                                    </span>
                                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${elMeta.badgeClass}`}>
                                      {elMeta.icon} {elMeta.label}
                                    </span>
                                    {currentRarity !== baseRarity && (
                                      <span className="text-[8px] font-bold px-1 py-0.2 rounded bg-black/70 border border-slate-600 text-slate-300">
                                        Gốc {baseRarity}
                                      </span>
                                    )}
                                    {otherDupCount > 0 && !nextQ.isMax && (
                                      <span className="text-[8px] font-black px-1 py-0.2 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200">
                                        ✨ x{otherDupCount}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => setStorageSlotMenuId(isMenuOpen ? null : gu.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-cyan-950/75 hover:bg-cyan-900 border border-cyan-400/50 text-cyan-200 text-[10px] font-black shrink-0 transition"
                              >
                                {isMenuOpen ? 'Đóng ▲' : 'Ra Trận ▾'}
                              </button>
                            </div>

                            {isMenuOpen && (
                              <div className="grid grid-cols-5 gap-1 pt-1.5 border-t border-white/10">
                                {[0, 1, 2, 3].map((slotIdx) => {
                                  const locked = slotIdx >= maxSlots;
                                  const req = getSlotUnlockRequirement(slotIdx, profile.faction);
                                  return (
                                    <button
                                      key={slotIdx}
                                      type="button"
                                      disabled={locked}
                                      title={locked ? `Mở khóa ở ${req.label}` : `Đưa vào Trận ${slotIdx + 1}`}
                                      onClick={() => {
                                        handleSwapFromStorage(slotIdx, origIdx);
                                        setStorageSlotMenuId(null);
                                      }}
                                      className={`py-1 rounded-md border text-[10px] font-bold transition ${
                                        locked
                                          ? 'bg-slate-900/70 border-slate-700/60 text-slate-500 cursor-not-allowed'
                                          : 'bg-cyan-950/80 hover:bg-cyan-700/70 border-cyan-500/45 text-cyan-100'
                                      }`}
                                    >
                                      {locked ? `🔒 T${slotIdx + 1}` : `Trận ${slotIdx + 1}`}
                                    </button>
                                  );
                                })}
                                <button
                                  type="button"
                                  disabled={!assistUnlocked}
                                  title={
                                    !assistUnlocked
                                      ? `Mở khóa ở ${getSlotUnlockRequirement('assist', profile.faction).label}`
                                      : 'Đưa vào Trận Vị Phụ Trợ'
                                  }
                                  onClick={() => {
                                    handleSwapAssistFromStorage(origIdx);
                                    setStorageSlotMenuId(null);
                                  }}
                                  className={`py-1 rounded-md border text-[10px] font-bold transition ${
                                    !assistUnlocked
                                      ? 'bg-slate-900/70 border-slate-700/60 text-slate-500 cursor-not-allowed'
                                      : 'bg-rose-950/80 hover:bg-rose-700/70 border-rose-500/50 text-rose-100'
                                  }`}
                                >
                                  {assistUnlocked ? '✨ Phụ' : '🔒 Phụ'}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>
      </div>
      )}
      </>
      )}

      {/* ================================================================ */}
      {/* 4. MODAL XEM CHI TIẾT ĐỒNG HÀNH (ẢNH LỚN TRÁI • FULL INFO PHẢI) */}
      {/* ================================================================ */}
      {inspectTarget && (() => {
        const isPet = inspectTarget.kind === 'pet';
        const targetId = isPet ? inspectTarget.pet.id : inspectTarget.gu.id;

        const liveLoc:
          | { loc: 'active'; idx: number }
          | { loc: 'assist' }
          | { loc: 'storage'; idx: number }
          | null = (() => {
          if (isPet) {
            const aIdx = profile.active_pets.findIndex((p) => p.id === targetId);
            if (aIdx >= 0) return { loc: 'active', idx: aIdx };
            if (profile.assist_pet?.id === targetId) return { loc: 'assist' };
            const sIdx = (profile.pet_storage || []).findIndex((p) => p.id === targetId);
            if (sIdx >= 0) return { loc: 'storage', idx: sIdx };
            return null;
          } else {
            const aIdx = profile.active_gus.findIndex((g) => g.id === targetId);
            if (aIdx >= 0) return { loc: 'active', idx: aIdx };
            if (profile.assist_gu?.id === targetId) return { loc: 'assist' };
            const sIdx = (profile.gu_storage || []).findIndex((g) => g.id === targetId);
            if (sIdx >= 0) return { loc: 'storage', idx: sIdx };
            return null;
          }
        })();

        const curPet = isPet
          ? liveLoc?.loc === 'active'
            ? profile.active_pets[liveLoc.idx]
            : liveLoc?.loc === 'assist'
            ? profile.assist_pet || inspectTarget.pet
            : liveLoc?.loc === 'storage'
            ? (profile.pet_storage || [])[liveLoc.idx] || inspectTarget.pet
            : inspectTarget.pet
          : null;
        const curGu = !isPet
          ? liveLoc?.loc === 'active'
            ? profile.active_gus[liveLoc.idx]
            : liveLoc?.loc === 'assist'
            ? profile.assist_gu || inspectTarget.gu
            : liveLoc?.loc === 'storage'
            ? (profile.gu_storage || [])[liveLoc.idx] || inspectTarget.gu
            : inspectTarget.gu
          : null;

        const unitName = isPet ? curPet!.name : curGu!.name;
        const unitRarity = isPet ? curPet!.rarity : curGu!.rarity;
        const unitPlus = isPet ? curPet!.quality_plus : curGu!.quality_plus;
        const evo = isPet ? curPet!.evolution_stage || 0 : curGu!.evolution_stage || 0;
        const art = isPet ? getPetArt(unitName, evo) : getGuArt(unitName, evo);
        const el = getUnitFiveElement(unitName, isPet ? 'NguThu' : 'CoSu');
        const elMeta = FIVE_ELEMENT_META[el];
        const clsMeta = COMBAT_CLASS_META[getUnitCombatClass(isPet ? curPet!.species || unitName : unitName, isPet ? 'NguThu' : 'CoSu')];
        const counterMeta = FIVE_ELEMENT_META[elMeta.counters];
        const baseRarity = getBaseUnitRarity(
          isPet ? curPet!.species || unitName : unitName,
          isPet ? 'NguThu' : 'CoSu',
          unitRarity
        );
        const kit = isPet
          ? getUnitSkillKit(curPet!.species || unitName, 'NguThu', curPet!.skill_name)
          : getUnitSkillKit(unitName, 'CoSu', curGu!.skill_name);
        const unitLore =
          (isPet ? curPet!.lore : curGu!.lore) ||
          (isPet ? getPetLoreByName(unitName) : getGuLoreByName(unitName));

        const cleanLower = normalizeBaseUnitName(isPet ? curPet!.species || unitName : unitName);
        const comboRecipes = isPet
          ? PET_COMBO_RECIPES.filter(
              (r) =>
                r.move.participantKeywords?.some((kw) => cleanLower.includes(kw)) ||
                r.requires.toLowerCase().includes(cleanLower)
            )
          : GU_COMBO_RECIPES.filter(
              (r) =>
                r.move.participantKeywords?.some((kw) => cleanLower.includes(kw)) ||
                r.requires.toLowerCase().includes(cleanLower)
            );
        const matchingPetBonds = isPet
          ? PET_GUARDIAN_BOND_CATALOG.filter((b) => {
              const hay = `${b.name} ${b.requirementText}`.toLowerCase();
              const spLower = normalizeBaseUnitName(curPet?.species || unitName);
              return hay.includes(cleanLower) || hay.includes(spLower);
            })
          : [];

        const nextQ = advanceQuality(unitRarity, unitPlus);
        const dupCount = !liveLoc
          ? 0
          : isPet
          ? (profile.pet_storage || []).filter((s) => {
              if (s.id === targetId) return false;
              return normalizeBaseUnitName(s.species || s.name) === cleanLower;
            }).length
          : (profile.gu_storage || []).filter((s) => {
              if (s.id === targetId) return false;
              return normalizeBaseUnitName(s.name) === cleanLower;
            }).length;

        const handleEquipFromModal = (dest: number | 'assist') => {
          if (!liveLoc) return;
          if (dest === 'assist' && !assistUnlocked) {
            addToast(`🔒 Vị Trận Phụ Trợ mở khóa ở ${getSlotUnlockRequirement('assist', profile.faction).label}!`);
            return;
          }
          if (typeof dest === 'number' && dest >= maxSlots) {
            addToast(`🔒 Vị Trận ${dest + 1} mở khóa ở ${getSlotUnlockRequirement(dest, profile.faction).label}!`);
            return;
          }
          if (liveLoc.loc === 'storage') {
            if (dest === 'assist') handleSwapAssistFromStorage(liveLoc.idx);
            else handleSwapFromStorage(dest, liveLoc.idx);
            return;
          }
          if (isPet) {
            if (liveLoc.loc === 'active') {
              if (dest === 'assist') {
                setProfile((prev) => {
                  const active = [...prev.active_pets];
                  const chosen = active[liveLoc.idx];
                  if (!chosen) return prev;
                  if (prev.assist_pet) {
                    active[liveLoc.idx] = prev.assist_pet;
                    return { ...prev, active_pets: active, assist_pet: chosen };
                  }
                  if (active.length <= 1) return prev;
                  active.splice(liveLoc.idx, 1);
                  return { ...prev, active_pets: active, assist_pet: chosen };
                });
                addToast(`✨ Đã chuyển [${unitName}] sang Trận Vị Phụ Trợ!`);
              } else if (dest !== liveLoc.idx && dest < profile.active_pets.length) {
                setProfile((prev) => {
                  const active = [...prev.active_pets];
                  [active[liveLoc.idx], active[dest]] = [active[dest], active[liveLoc.idx]];
                  return { ...prev, active_pets: active };
                });
                addToast(`⚔️ Đã đổi [${unitName}] sang Trận ${dest + 1}!`);
              }
            } else if (liveLoc.loc === 'assist' && dest !== 'assist') {
              setProfile((prev) => {
                const active = [...prev.active_pets];
                const curAssist = prev.assist_pet;
                if (!curAssist) return prev;
                if (dest < active.length) {
                  const old = active[dest];
                  active[dest] = curAssist;
                  return { ...prev, active_pets: active, assist_pet: old };
                }
                active.push(curAssist);
                return { ...prev, active_pets: active, assist_pet: null };
              });
              addToast(`⚔️ Đã đưa [${unitName}] ra Trận ${dest + 1}!`);
            }
          } else {
            if (liveLoc.loc === 'active') {
              if (dest === 'assist') {
                setProfile((prev) => {
                  const active = [...prev.active_gus];
                  const chosen = active[liveLoc.idx];
                  if (!chosen) return prev;
                  if (prev.assist_gu) {
                    active[liveLoc.idx] = prev.assist_gu;
                    return { ...prev, active_gus: active, assist_gu: chosen };
                  }
                  if (active.length <= 1) return prev;
                  active.splice(liveLoc.idx, 1);
                  return { ...prev, active_gus: active, assist_gu: chosen };
                });
                addToast(`✨ Đã chuyển [${unitName}] sang Trận Vị Phụ Trợ!`);
              } else if (dest !== liveLoc.idx && dest < profile.active_gus.length) {
                setProfile((prev) => {
                  const active = [...prev.active_gus];
                  [active[liveLoc.idx], active[dest]] = [active[dest], active[liveLoc.idx]];
                  return { ...prev, active_gus: active };
                });
                addToast(`⚔️ Đã đổi [${unitName}] sang Trận ${dest + 1}!`);
              }
            } else if (liveLoc.loc === 'assist' && dest !== 'assist') {
              setProfile((prev) => {
                const active = [...prev.active_gus];
                const curAssist = prev.assist_gu;
                if (!curAssist) return prev;
                if (dest < active.length) {
                  const old = active[dest];
                  active[dest] = curAssist;
                  return { ...prev, active_gus: active, assist_gu: old };
                }
                active.push(curAssist);
                return { ...prev, active_gus: active, assist_gu: null };
              });
              addToast(`⚔️ Đã đưa [${unitName}] ra Trận ${dest + 1}!`);
            }
          }
        };

        const guMaxExp = curGu ? curGu.max_exp || computeGuMaxExp(curGu.chuyen, curGu.sub_stage || 0, curGu.rarity) : 100;
        const guExp = curGu ? Math.min(guMaxExp, curGu.exp || 0) : 0;
        const guCanEvolve = Boolean(
          curGu && guExp >= guMaxExp && !(curGu.chuyen >= 10 && (curGu.sub_stage || 0) >= 4)
        );
        const rageCosts = getUnitRageCosts(kit, unitRarity);

        return createPortal(
          <div
            className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm"
            onClick={closeInspectModal}
          >
            <div
              className="xianxia-panel rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-amber-400/50"
              onClick={(e) => e.stopPropagation()}
            >
              {/* HEADER CỐ ĐỊNH KHÔNG BAO GIỜ BỊ CHE HOẶC CẮT CHỮ */}
              <div className="shrink-0 px-5 py-3 border-b border-amber-500/25 bg-black/75 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded ${getQualityBadgeClass(unitRarity)}`}>
                    {formatQualityLabel(unitRarity, unitPlus)}
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-amber-100 truncate">{unitName}</h3>
                  {unitRarity !== baseRarity && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black/70 border border-slate-600 text-slate-300">
                      Gốc {baseRarity}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                  <span>
                    Ngũ Hành:{' '}
                    <strong className="text-emerald-300">
                      Khắc {counterMeta.icon} {counterMeta.label} (+30%)
                    </strong>
                  </span>
                  {!isPet && (
                    <span>
                      Thức ăn: <strong className="text-emerald-300">{getFoodDisplayName(curGu!.favorite_food)}</strong>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={closeInspectModal}
                    className="p-1.5 rounded-lg bg-slate-900/95 hover:bg-slate-800 border border-slate-700 text-slate-200 transition shrink-0"
                    title="Đóng"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* THÂN MODAL CUỘN ĐỘC LẬP */}
              <div className="p-5 overflow-y-auto flex-1">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                  {/* ==================== CỘT TRÁI: ARTWORK + TRUYỀN THUYẾT + THÔNG SỐ + CHO ĂN & TIẾN HÓA ==================== */}
                  <div className="md:col-span-5 flex flex-col gap-3">
                    <div
                      className={`relative h-56 sm:h-64 w-full rounded-2xl overflow-hidden bg-black shadow-2xl shrink-0 ${getBasePortraitBorderClass(
                        unitRarity
                      )}`}
                    >
                      <img
                        src={art.src}
                        style={art.filter ? { filter: art.filter } : undefined}
                        alt={unitName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-3.5 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${getQualityBadgeClass(unitRarity)}`}>
                            {formatQualityLabel(unitRarity, unitPlus)}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${clsMeta.badgeClass}`}>
                            {clsMeta.icon} {clsMeta.name} ({clsMeta.roleLabel})
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${elMeta.badgeClass}`}>
                            {elMeta.icon} Hệ {elMeta.label}
                          </span>
                          {(isPet ? curPet!.is_special_reincarnated : curGu!.is_special_reincarnated) && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-500/25 border border-amber-400/70 text-amber-100">
                              ⏳ {(isPet ? curPet!.special_class_label : curGu!.special_class_label) || 'Nghịch Chuyển Đặc Biệt'}
                            </span>
                          )}
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-950/90 border border-purple-500/50 text-purple-200">
                            {evo === 0 ? 'Bậc 1' : evo === 1 ? (isPet ? '★ Giác Tỉnh' : '★ Cổ Vương') : (isPet ? '👑 Thần Hóa' : '👑 Tiên Cổ')}
                          </span>
                          {liveLoc && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-500/25 border border-amber-400/60 text-amber-200">
                              {liveLoc.loc === 'active'
                                ? `⚔️ Trận ${liveLoc.idx + 1}`
                                : liveLoc.loc === 'assist'
                                ? '✨ Phụ Trợ'
                                : '📦 Trong Kho'}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-black text-amber-100 leading-tight">{unitName}</h3>
                        <p className="text-[11px] text-slate-300">
                          {isPet
                            ? `${curPet!.species} • ${formatPetRealm(curPet!.level)} • ${getPetTierName(curPet!.tier)}`
                            : `Chuyển ${curGu!.chuyen} • ${GU_SUB_STAGES[curGu!.sub_stage || 0]} • ${curGu!.role}`}
                        </p>
                      </div>
                    </div>

                    {/* Câu chuyện / Truyền thuyết (Đặt lên trên thanh Stats) */}
                    <div className="rounded-xl border border-rose-500/40 bg-gradient-to-br from-rose-950/45 via-[#140b12] to-amber-950/25 p-3 space-y-1">
                      <div className="text-[10px] font-black uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                        📖 Câu Chuyện &amp; Truyền Thuyết
                      </div>
                      <p className="text-[11px] text-rose-100/90 leading-relaxed italic">
                        &quot;{unitLore}&quot;
                      </p>
                    </div>

                    {/* Thông Số Cơ Bản */}
                    <div className="grid grid-cols-4 gap-1.5 text-center">
                      <div className="p-2 rounded-xl bg-black/55 border border-rose-500/30">
                        <div className="text-[10px] text-slate-400">❤️ Sinh Lực</div>
                        <div className="text-xs sm:text-sm font-mono font-black text-rose-300">
                          {isPet ? curPet!.max_hp : `+${curGu!.hp_bonus}`}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-black/55 border border-amber-500/30">
                        <div className="text-[10px] text-slate-400">⚔️ Công Kích</div>
                        <div className="text-xs sm:text-sm font-mono font-black text-amber-300">
                          {isPet ? curPet!.atk : `+${curGu!.atk_bonus}`}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-black/55 border border-cyan-500/30">
                        <div className="text-[10px] text-slate-400">🛡️ Phòng Ngự</div>
                        <div className="text-xs sm:text-sm font-mono font-black text-cyan-300">
                          {isPet ? curPet!.def : `+${curGu!.def_bonus}`}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-black/55 border border-emerald-500/30">
                        <div className="text-[10px] text-slate-400">💨 Tốc Độ</div>
                        <div className="text-xs sm:text-sm font-mono font-black text-emerald-300">
                          {isPet ? curPet!.spd : `+${curGu!.spd_bonus}`}
                        </div>
                      </div>
                    </div>

                    {/* Kinh Nghiệm, Cho Ăn & Tiến Hóa Trực Tiếp */}
                    {liveLoc && (
                      <div className="mt-auto rounded-xl border border-emerald-500/35 bg-black/55 p-3 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                            <Utensils className="w-3.5 h-3.5" /> Kinh Nghiệm &amp; Cho Ăn Trực Tiếp
                          </span>
                          <span className="font-mono font-bold text-amber-300">
                            {isPet ? `${curPet!.exp} / ${curPet!.max_exp} EXP` : `${guExp} / ${guMaxExp} EXP`}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-amber-300 transition-all rounded-full"
                            style={{
                              width: `${Math.min(
                                100,
                                isPet
                                  ? (curPet!.exp / Math.max(1, curPet!.max_exp)) * 100
                                  : (guExp / Math.max(1, guMaxExp)) * 100
                              )}%`,
                            }}
                          />
                        </div>

                        {isPet ? (
                          <div className="space-y-1.5">
                            <div className="grid grid-cols-3 gap-1.5">
                              {PET_FOOD_ITEMS.map((food) => {
                                const count = petFoodBag[food.key] || 0;
                                return (
                                  <button
                                    key={food.key}
                                    type="button"
                                    disabled={count <= 0}
                                    onClick={() =>
                                      liveLoc.loc === 'storage'
                                        ? handleFeedStoragePet(liveLoc.idx, food.key)
                                        : handleFeedPet(liveLoc.loc === 'assist' ? 'assist' : liveLoc.idx, food.key)
                                    }
                                    className={`py-1.5 px-1.5 rounded-lg border text-[10px] font-bold flex flex-col items-center transition disabled:opacity-35 ${food.accent}`}
                                  >
                                    <span className="truncate max-w-full">{food.label}</span>
                                    <span className="text-[9px] font-mono opacity-85">+{food.exp} • x{count}</span>
                                  </button>
                                );
                              })}
                            </div>
                            {evo < 2 && liveLoc.loc !== 'storage' && (
                              <button
                                type="button"
                                onClick={() => handleAscendPetEvolution(liveLoc.loc === 'assist' ? 'assist' : liveLoc.idx)}
                                title={
                                  evo === 0
                                    ? `Yêu cầu: ${formatPetRealm(12)} • 3 Linh Thú Đan • 2 Tẩy Tủy Dịch • 1 Thú Hồn Tinh Thạch`
                                    : `Yêu cầu: ${formatPetRealm(25)} • 3 Huyết Nhục • 2 Thú Hồn Tinh Thạch • 1 Thái Cổ Thần Huyết`
                                }
                                className="w-full py-1.5 rounded-lg bg-gradient-to-r from-amber-600/35 to-purple-600/35 hover:brightness-120 border border-amber-400/55 text-amber-200 text-[10px] font-black transition"
                              >
                                👑 Tiến Hóa Bậc {evo + 2} ({evo === 0 ? 'Giác Tỉnh +35%' : 'Thần Hóa +55%'})
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="grid grid-cols-3 gap-1.5">
                              {(['so', 'trung', 'cao'] as const).map((tier) => {
                                const st = getGuFoodTierStock(curGu!.favorite_food, tier);
                                const label = tier === 'so' ? 'Sơ Cấp' : tier === 'trung' ? 'Trung Cấp' : 'Cao Cấp';
                                const cls =
                                  tier === 'so'
                                    ? 'border-emerald-500/40 bg-emerald-950/45 hover:bg-emerald-900/60 text-emerald-200'
                                    : tier === 'trung'
                                    ? 'border-amber-500/45 bg-amber-950/45 hover:bg-amber-900/60 text-amber-200'
                                    : 'border-rose-500/45 bg-rose-950/45 hover:bg-rose-900/60 text-rose-200';
                                return (
                                  <button
                                    key={tier}
                                    type="button"
                                    disabled={st <= 0}
                                    onClick={() =>
                                      liveLoc.loc === 'storage'
                                        ? handleFeedStorageGu(liveLoc.idx, tier)
                                        : handleFeedGu(liveLoc.loc === 'assist' ? 'assist' : liveLoc.idx, tier)
                                    }
                                    className={`py-1.5 px-1.5 rounded-lg border text-[10px] font-bold flex flex-col items-center disabled:opacity-35 transition ${cls}`}
                                  >
                                    <span>{label} (x{st})</span>
                                    <span className="text-[9px] font-mono">+{GU_FOOD_TIER_EXP[tier]} EXP</span>
                                  </button>
                                );
                              })}
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCraftGuFoodTier(curGu!.favorite_food, 'trung')}
                                className="flex-1 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-200/90 text-[9px] font-bold transition"
                              >
                                ⚗️ 3 Sơ ➔ 1 Trung
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCraftGuFoodTier(curGu!.favorite_food, 'cao')}
                                className="flex-1 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-rose-200/90 text-[9px] font-bold transition"
                              >
                                🔥 3 Trung ➔ 1 Cao
                              </button>
                            </div>
                            {guCanEvolve && liveLoc.loc !== 'storage' && (
                              <button
                                type="button"
                                onClick={() => handleEvolveGu(liveLoc.loc === 'assist' ? 'assist' : liveLoc.idx)}
                                className="w-full py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg animate-pulse transition"
                              >
                                <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                                {(curGu!.sub_stage || 0) >= 4
                                  ? `ĐỘT PHÁ CHUYỂN ${curGu!.chuyen + 1}!`
                                  : `LÊN ${GU_SUB_STAGES[(curGu!.sub_stage || 0) + 1].toUpperCase()}!`}
                              </button>
                            )}
                            {evo < 2 && liveLoc.loc !== 'storage' && (
                              <button
                                type="button"
                                onClick={() => handleAscendGuEvolution(liveLoc.loc === 'assist' ? 'assist' : liveLoc.idx)}
                                title={
                                  evo === 0
                                    ? 'Yêu cầu: Chuyển 3 • 3 Thiên Niên Độc Thảo • 2 Huyết Tinh Ma Châu • 1 Cổ Nguyên Kết Tinh'
                                    : 'Yêu cầu: Chuyển 6 • 3 Lạc Phách Sơn Tuyền • 2 Cổ Nguyên Kết Tinh • 1 Tiên Cổ Đạo Ngân'
                                }
                                className="w-full py-1.5 rounded-lg bg-gradient-to-r from-purple-600/40 to-amber-600/35 hover:brightness-120 border border-amber-400/55 text-amber-200 text-[10px] font-black transition"
                              >
                                👑 Tiến Hóa Bậc {evo + 2} ({evo === 0 ? 'Cổ Vương +35%' : 'Tiên Cổ +55%'})
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* ==================== CỘT PHẢI: SÁT CHIÊU, KỸ NĂNG & ĐIỀU PHỐI GỌN ==================== */}
                  <div className="md:col-span-7 flex flex-col gap-3">
                    {/* 1. Các Sát Chiêu / Trận Pháp Có Thể Kết Hợp Cùng */}
                    <div className="rounded-xl border border-orange-500/35 bg-black/50 p-3.5 space-y-2.5">
                      <h4 className="text-[11px] font-black uppercase tracking-wider text-orange-300 flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-orange-400" />
                        {isPet
                          ? `Trận Pháp & Liên Kết Hợp Kích (${comboRecipes.length + matchingPetBonds.length})`
                          : `Sát Chiêu Có Thể Kết Hợp Cùng (${comboRecipes.length})`}
                      </h4>
                      {comboRecipes.length === 0 && matchingPetBonds.length === 0 ? (
                        <p className="text-[11px] text-slate-400">
                          Đơn vị này có thể linh hoạt phối hợp vào các Sát Chiêu / Trận Pháp tổng hợp khi đủ đội hình.
                        </p>
                      ) : (
                        <div className="space-y-2 pt-0.5 max-h-48 overflow-y-auto pr-1">
                          {comboRecipes.map((r) => (
                            <div
                              key={r.id}
                              className="p-2.5 rounded-lg border border-amber-500/30 bg-amber-950/20 text-[10px] space-y-0.5"
                            >
                              <div className="font-bold text-amber-200 flex items-center justify-between gap-2">
                                <span>🔥 {r.move.name}</span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/60 text-cyan-300 shrink-0">
                                  {r.tier}
                                </span>
                              </div>
                              <div className="text-cyan-300">Cần kết hợp: {r.requires}</div>
                              <div className="text-slate-300">{r.move.desc}</div>
                            </div>
                          ))}
                          {matchingPetBonds.map((b) => (
                            <div
                              key={b.id}
                              className="p-2.5 rounded-lg border border-emerald-500/30 bg-emerald-950/20 text-[10px] space-y-0.5"
                            >
                              <div className="font-bold text-emerald-200">
                                {b.icon} {b.name} ({b.statSummary})
                              </div>
                              <div className="text-cyan-300">Cần: {b.requirementText}</div>
                              <div className="text-slate-300">{b.skillUpgradeText}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 2. Bộ Kỹ Năng Chiến Đấu */}
                    <div className="rounded-xl border border-amber-500/25 bg-black/45 p-3.5 space-y-2 text-[11px]">
                      <h4 className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                        📜 Bộ Kỹ Năng Chiến Đấu
                      </h4>
                      <div>
                        <span className="font-bold text-cyan-300">⚔️ Đánh Thường — {kit.basicName}: </span>
                        <span className="text-slate-300">{kit.basicDesc}</span>
                      </div>
                      <div>
                        <span className="font-bold text-purple-300">
                          ✨ Tuyệt Kỹ — {kit.skillName} ({rageCosts.skill2Cost} Nộ):{' '}
                        </span>
                        <span className="text-slate-300">{kit.skillDesc}</span>
                      </div>
                      <div>
                        <span className="font-bold text-amber-300">
                          ⚡ Đại Chiêu — {kit.ultName} ({rageCosts.ultiCost} Nộ):{' '}
                        </span>
                        <span className="text-slate-300">{kit.ultDesc}</span>
                      </div>
                      <div className="pt-1 border-t border-slate-800">
                        <span className="font-bold text-emerald-300">🌟 Nội Tại — {kit.passiveName}: </span>
                        <span className="text-slate-300">{kit.passiveDesc}</span>
                      </div>
                      <div className="pt-1 border-t border-slate-800">
                        <span className="font-bold text-sky-300">
                          {clsMeta.icon} Đặc Tính Class [{clsMeta.name} • {clsMeta.roleLabel} ({clsMeta.line === 'front' ? 'Tiền Tuyến' : 'Hậu Tuyến'})]:{' '}
                        </span>
                        <span className="text-slate-300">{clsMeta.classPassiveName} — {clsMeta.classPassiveDesc}</span>
                      </div>
                    </div>

                    {/* 3. Toàn Bộ Chức Năng: Nút Chọn Vị Trí Gọn + Hợp Nhất / Luyện Hóa */}
                    {liveLoc && (
                      <div className="mt-auto rounded-xl border border-slate-700/80 bg-black/55 p-3.5 space-y-2.5">
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-300">
                          ⚙️ Điều Phối &amp; Nâng Cấp Nhanh
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {/* Nút chọn vị trí gọn ngang hàng với Hợp Nhất / Luyện Hóa */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setDetailSlotMenuOpen((v) => !v)}
                              className="w-fit min-w-[185px] py-2 px-3 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-400/50 text-xs font-black text-cyan-100 flex items-center justify-between gap-2 transition"
                            >
                              <span>
                                {liveLoc.loc === 'active'
                                  ? `⚔️ Trận ${liveLoc.idx + 1}`
                                  : liveLoc.loc === 'assist'
                                  ? '✨ Phụ Trợ'
                                  : '📦 Trong Kho'}
                              </span>
                              <span className="text-[10px] text-amber-300">
                                {detailSlotMenuOpen ? 'Đóng ▲' : 'Đổi Vị Trí ▼'}
                              </span>
                            </button>

                            {detailSlotMenuOpen && (
                              <div className="absolute bottom-full mb-1.5 left-0 z-30 w-60 rounded-xl border border-cyan-500/45 bg-[#061112]/95 p-1.5 space-y-1 shadow-2xl">
                                {[0, 1, 2, 3].map((slotIdx) => {
                                  const isHere = liveLoc.loc === 'active' && liveLoc.idx === slotIdx;
                                  const locked = slotIdx >= maxSlots;
                                  const req = getSlotUnlockRequirement(slotIdx, profile.faction);
                                  return (
                                    <button
                                      key={slotIdx}
                                      type="button"
                                      disabled={isHere || locked}
                                      title={locked ? `Mở khóa ở ${req.label}` : undefined}
                                      onClick={() => {
                                        handleEquipFromModal(slotIdx);
                                        setDetailSlotMenuOpen(false);
                                      }}
                                      className={`w-full py-1.5 px-2.5 rounded-lg text-left text-[11px] font-bold flex items-center justify-between gap-2 transition ${
                                        isHere
                                          ? 'bg-cyan-500/25 border border-cyan-300/60 text-white cursor-default'
                                          : locked
                                          ? 'bg-slate-900/60 text-slate-500 cursor-not-allowed'
                                          : 'hover:bg-cyan-900/60 text-cyan-100'
                                      }`}
                                    >
                                      <span>{locked ? `🔒 Trận ${slotIdx + 1}` : `⚔️ Trận ${slotIdx + 1}`}</span>
                                      <span className={`text-[10px] ${locked ? 'text-amber-300/75' : 'text-cyan-300'}`}>
                                        {isHere ? '✓' : locked ? req.label : 'Chọn'}
                                      </span>
                                    </button>
                                  );
                                })}
                                {(() => {
                                  const reqAssist = getSlotUnlockRequirement('assist', profile.faction);
                                  const isAssistHere = liveLoc.loc === 'assist';
                                  return (
                                    <button
                                      type="button"
                                      disabled={isAssistHere || !assistUnlocked}
                                      title={!assistUnlocked ? `Mở khóa ở ${reqAssist.label}` : undefined}
                                      onClick={() => {
                                        handleEquipFromModal('assist');
                                        setDetailSlotMenuOpen(false);
                                      }}
                                      className={`w-full py-1.5 px-2.5 rounded-lg text-left text-[11px] font-bold flex items-center justify-between gap-2 transition ${
                                        isAssistHere
                                          ? 'bg-rose-500/25 border border-rose-300/60 text-white cursor-default'
                                          : !assistUnlocked
                                          ? 'bg-slate-900/60 text-slate-500 cursor-not-allowed'
                                          : 'hover:bg-rose-900/60 text-rose-200'
                                      }`}
                                    >
                                      <span>{!assistUnlocked ? '🔒 Phụ Trợ' : '✨ Phụ Trợ'}</span>
                                      <span className={`text-[10px] ${!assistUnlocked ? 'text-amber-300/75' : 'text-rose-300'}`}>
                                        {isAssistHere ? '✓' : !assistUnlocked ? reqAssist.label : 'Chọn'}
                                      </span>
                                    </button>
                                  );
                                })()}
                              </div>
                            )}
                          </div>

                          {dupCount > 0 && !nextQ.isMax && (
                            <button
                              type="button"
                              onClick={() => {
                                if (liveLoc.loc === 'storage') {
                                  if (isPet) handleFuseStoragePet(liveLoc.idx);
                                  else handleFuseStorageGu(liveLoc.idx);
                                } else {
                                  const t = liveLoc.loc === 'assist' ? 'assist' : liveLoc.idx;
                                  if (isPet) handleFuseDuplicatePet(t);
                                  else handleFuseDuplicateGu(t);
                                }
                              }}
                              className="py-2 px-3 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/60 text-amber-200 text-xs font-black transition"
                            >
                              ✨ Hợp Nhất (x{dupCount}) ➔ {formatQualityLabel(nextQ.nextRarity, nextQ.nextPlus)}
                            </button>
                          )}

                          {liveLoc.loc === 'storage' && (
                            <button
                              type="button"
                              onClick={() => {
                                closeInspectModal();
                                if (isPet) requestRefineStoragePet(liveLoc.idx);
                                else requestRefineStorageGu(liveLoc.idx);
                              }}
                              className="py-2 px-3.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-xs font-bold transition"
                            >
                              🔥 Luyện Hóa
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        );
      })()}
      {/* ================================================================ */}
      {/* 5. POPUP XÁC NHẬN LUYỆN HÓA (TRÁNH XÓA NHẦM CỔ / LINH THÚ HIẾM)   */}
      {/* ================================================================ */}
      {pendingRefine && (() => {
        const isHighRarity =
          (pendingRefine.kind === 'pet' &&
            (pendingRefine.pet.rarity === 'SSR' ||
              pendingRefine.pet.rarity === 'UR' ||
              pendingRefine.pet.rarity === 'LR')) ||
          (pendingRefine.kind === 'gu' &&
            (pendingRefine.gu.rarity === 'SSR' ||
              pendingRefine.gu.rarity === 'UR' ||
              pendingRefine.gu.rarity === 'LR'));
        return createPortal(
          <div
            className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setPendingRefine(null)}
          >
            <div
              className="xianxia-panel rounded-2xl w-full max-w-md p-5 space-y-4 shadow-2xl border border-rose-500/55"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2 border-b border-rose-500/25 pb-3">
                <div>
                  <h3 className="text-base font-black text-rose-200 flex items-center gap-2">
                    🔥 Xác Nhận Luyện Hóa
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Thao tác này không thể hoàn tác. Nguyên liệu sẽ được cộng ngay vào Túi Đồ.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingRefine(null)}
                  className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {pendingRefine.kind === 'batch_rs' ? (
                <div className="rounded-xl border border-amber-500/35 bg-black/50 p-3.5 text-xs text-slate-200 leading-relaxed">
                  Bạn sắp luyện hóa{' '}
                  <span className="font-black text-amber-300">{pendingRefine.count} bản sao R / SR dư</span>{' '}
                  trong Kho (vẫn giữ lại 1 bản mỗi loài và <strong>không đụng tới SSR / UR / LR</strong>).
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-black/50 p-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border border-rose-500/50 bg-black shrink-0">
                    <img
                      src={
                        pendingRefine.kind === 'pet'
                          ? getPetArt(pendingRefine.pet.name, pendingRefine.pet.evolution_stage).src
                          : getGuArt(pendingRefine.gu.name, pendingRefine.gu.evolution_stage).src
                      }
                      alt="target"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`text-[10px] font-black px-1.5 py-0.5 rounded ${getQualityBadgeClass(
                        pendingRefine.kind === 'pet' ? pendingRefine.pet.rarity : pendingRefine.gu.rarity
                      )}`}
                    >
                      {formatQualityLabel(
                        pendingRefine.kind === 'pet' ? pendingRefine.pet.rarity : pendingRefine.gu.rarity,
                        pendingRefine.kind === 'pet'
                          ? pendingRefine.pet.quality_plus
                          : pendingRefine.gu.quality_plus
                      )}
                    </span>
                    <div className="text-sm font-black text-white truncate mt-1">
                      {pendingRefine.kind === 'pet' ? pendingRefine.pet.name : pendingRefine.gu.name}
                    </div>
                  </div>
                </div>
              )}

              {isHighRarity && (
                <div className="rounded-xl border border-red-500/60 bg-red-950/60 px-3 py-2 text-[11px] font-bold text-red-200">
                  ⚠️ CẢNH BÁO HIẾM: Đây là {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} phẩm chất cao (SSR / UR / LR)! Hãy cân nhắc giữ lại để <strong>✨ Hợp Nhất</strong> thay vì luyện hóa.
                </div>
              )}

              <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-3 space-y-1.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                  🎁 Nguyên Liệu Tăng Cấp Nhận Được:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {pendingRefine.rewards.map((rw) => (
                    <span
                      key={rw}
                      className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-black/55 border border-emerald-500/35 text-emerald-100"
                    >
                      {rw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingRefine(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="button"
                  onClick={confirmPendingRefine}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-110 text-white text-xs font-black shadow-lg shadow-red-600/30 transition"
                >
                  🔥 Xác Nhận Luyện Hóa
                </button>
              </div>
            </div>
          </div>,
          document.body
        );
      })()}
    </div>
  );
};
