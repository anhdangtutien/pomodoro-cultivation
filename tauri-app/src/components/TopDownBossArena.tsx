import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PlayerProfile, Faction } from '../types';
import { StoryBoss, getMaTinhPenalty } from '../data/storyEngine';
import { getTodayAutoBattleCharges, getRealmInfo } from '../data/realmSystem';
import {
  getAssistPetAura,
  getUnitSkillKit,
  getUnitVfxTheme,
  getUnitFiveElement,
  getElementAdvantage,
  FIVE_ELEMENT_META,
  FiveElement,
  resolveAllTeamCombos,
  resolvePetGuardianBonds,
  UnitSkillKit,
  VfxTheme,
  UnitCombatClass,
  COMBAT_CLASS_META,
  getUnitCombatClass,
  getUnitRageCosts,
} from '../data/combatSkills';
import { getPetArt, getGuArt } from '../utils/petAssets';
import { AnimatedUnitSprite } from './AnimatedUnitSprite';
import { BattleVfxCanvas, VfxBurstEvent, resolveUnitVfxStyle } from './BattleVfxCanvas';
import { sfx } from '../utils/soundEngine';
import {
  Swords,
  Shield,
  Zap,
  Sparkles,
  Bot,
  Hand,
  ArrowLeft,
  Crosshair,
  Star,
  Flame,
  Volume2,
  VolumeX,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export interface CustomEnemySpec {
  slotIndex: number;
  name: string;
  subtitle: string;
  unitSpecies: string;
  faction: Faction;
  maxHp: number;
  atk: number;
  def: number;
  isBoss?: boolean;
  skillName?: string;
  ultName?: string;
  rarity?: string;
}

export interface CustomEnemyAssistSpec {
  name: string;
  species: string;
  faction: Faction;
  effectLabel: string;
}

export interface BattleVictoryStats {
  turnsUsed: number;
  minHpRatio: number; // 0..1 (tỉ lệ HP thấp nhất trong toàn đội hình người chơi)
  deaths: number;
}

interface TopDownBossArenaProps {
  profile: PlayerProfile;
  boss: StoryBoss;
  customEnemies?: CustomEnemySpec[];
  customEnemyAssist?: CustomEnemyAssistSpec | null;
  arenaBadge?: string;
  victoryTitle?: string;
  victorySubtitle?: string;
  onConsumeAutoBattle?: () => boolean;
  onVictory: (stats?: BattleVictoryStats) => void;
  onDefeat: () => void;
  onExit: () => void;
}

interface BattleUnit {
  id: string;
  slotIndex: number; // 0..1: Tiền Tuyến, 2..3: Hậu Tuyến
  name: string;
  subtitle: string;
  artSrc: string;
  artFilter?: string;
  hp: number;
  maxHp: number;
  shield: number;
  atk: number;
  def: number;
  rage: number;
  skillRageCost: number;
  maxRage: number;
  poisonTurns: number;
  frozenTurns: number;
  stunTurns: number;
  armorBreakTurns: number;
  tauntTurns: number;
  tauntHitsLeft: number;
  fortifyTurns: number;
  atkBuffTurns: number;
  defBuffTurns: number;
  pierceBuffTurns: number;
  silenceTurns: number;
  counterTurns: number;
  usedUndying: boolean;
  isBoss?: boolean;
  kit: UnitSkillKit;
  vfxTheme: VfxTheme;
  element: FiveElement;
  combatClass: UnitCombatClass;
}

const DEFAULT_STATUS_FIELDS = {
  poisonTurns: 0,
  frozenTurns: 0,
  stunTurns: 0,
  armorBreakTurns: 0,
  tauntTurns: 0,
  tauntHitsLeft: 0,
  fortifyTurns: 0,
  atkBuffTurns: 0,
  defBuffTurns: 0,
  pierceBuffTurns: 0,
  silenceTurns: 0,
  counterTurns: 0,
  usedUndying: false,
};

interface FloatingPopup {
  id: number;
  side: 'player' | 'enemy';
  slotIndex: number;
  text: string;
  color: string;
}

interface ActiveVfxBanner {
  kind: 'ult' | 'combo';
  title: string;
  subtitle: string;
  theme: VfxTheme;
  portraits: Array<{ src: string; filter?: string; name: string }>;
}

// Tọa độ phần trăm trên sân đấu World Art Top-Down 3/4 (4 đơn vị/phe: 2 Tiền Tuyến + 2 Hậu Tuyến, so le tránh chồng thẻ)
const PLAYER_ISO_POS: Array<{ left: number; top: number; role: string; bonus: string }> = [
  { left: 36, top: 38, role: 'Tiền Tuyến I', bonus: '+15% DEF' },
  { left: 32, top: 78, role: 'Tiền Tuyến II', bonus: '+10% ATK/DEF' },
  { left: 17, top: 34, role: 'Hậu Tuyến I', bonus: '+15% Crit' },
  { left: 13, top: 75, role: 'Hậu Tuyến II', bonus: '+12% Hồi Phục' },
];

const ENEMY_ISO_POS: Array<{ left: number; top: number }> = [
  { left: 64, top: 38 },
  { left: 68, top: 78 },
  { left: 83, top: 34 },
  { left: 87, top: 75 },
];

function buildPlayerTeam(profile: PlayerProfile): BattleUnit[] {
  const isNguThu = profile.faction === 'NguThu';
  const { maxSlots, assistUnlocked } = getRealmInfo(profile);
  const streakBonus = profile.current_streak_days * 8;
  const tuViAtkBonus = Math.floor(profile.tu_vi_exp / 45);

  const maPenalty = getMaTinhPenalty(profile.story?.ma_tinh || 0);
  const applySlotBonus = (slotIdx: number, atk: number, def: number) => ({
    atk: Math.round((slotIdx === 1 ? atk * 1.1 : atk) * maPenalty.atkMult),
    def: Math.round((slotIdx === 0 ? def * 1.15 : slotIdx === 1 ? def * 1.1 : def) * maPenalty.defMult),
  });

  if (!isNguThu) {
    const gus = profile.active_gus.slice(0, maxSlots);
    if (gus.length === 0) {
      const art = getGuArt('Nguyệt Quang Cổ');
      const kit = getUnitSkillKit('Nguyệt Quang Cổ', 'CoSu');
      const combatClass = getUnitCombatClass('Nguyệt Quang Cổ', 'CoSu');
      const rageCosts = getUnitRageCosts(kit, 'R');
      const maxHp = 190 + streakBonus;
      const shieldPct = (kit.passiveType === 'thorns' ? 0.2 : 0) + (combatClass === 'tank' ? 0.15 : 0);
      return [
        {
          id: 'p-0',
          slotIndex: 0,
          name: 'Nguyệt Quang Cổ',
          subtitle: 'Nhất Chuyển',
          artSrc: art.src,
          artFilter: art.filter,
          hp: maxHp,
          maxHp,
          shield: Math.round(maxHp * shieldPct),
          atk: 34 + tuViAtkBonus,
          def: 14,
          rage: (kit.passiveType === 'rage_boost' ? 50 : 30) + (combatClass === 'support' ? 10 : 0),
          skillRageCost: rageCosts.skill2Cost,
          maxRage: rageCosts.ultiCost,
          ...DEFAULT_STATUS_FIELDS,
          kit,
          vfxTheme: getUnitVfxTheme('Nguyệt Quang Cổ', 'CoSu'),
          element: getUnitFiveElement('Nguyệt Quang Cổ', 'CoSu'),
          combatClass,
        },
      ];
    }
    return gus.map((g, idx) => {
      const art = getGuArt(g.name);
      const kit = getUnitSkillKit(g.name, 'CoSu', g.skill_name);
      const combatClass = getUnitCombatClass(g.name, 'CoSu');
      const rageCosts = getUnitRageCosts(kit, g.rarity || 'R');
      const maxHp = Math.max(150, 110 + g.hp_bonus * 2 + streakBonus);
      const boosted = applySlotBonus(
        idx,
        Math.max(24, 18 + g.atk_bonus + tuViAtkBonus),
        Math.max(10, 6 + g.def_bonus)
      );
      const shieldPct = (kit.passiveType === 'thorns' ? 0.2 : 0) + (combatClass === 'tank' ? 0.15 : 0);
      const startRage = Math.min(
        rageCosts.ultiCost,
        (kit.passiveType === 'rage_boost' ? 50 : 25) +
          (combatClass === 'support' ? 10 : 0) +
          (idx === 3 ? 15 : 0)
      );
      return {
        id: `p-${idx}`,
        slotIndex: idx,
        name: g.name,
        subtitle: `${g.chuyen} Chuyển • ${g.rarity}`,
        artSrc: art.src,
        artFilter: art.filter,
        hp: maxHp,
        maxHp,
        shield: Math.round(maxHp * shieldPct),
        atk: boosted.atk,
        def: boosted.def,
        rage: startRage,
        skillRageCost: rageCosts.skill2Cost,
        maxRage: rageCosts.ultiCost,
        ...DEFAULT_STATUS_FIELDS,
        kit,
        vfxTheme: getUnitVfxTheme(g.name, 'CoSu'),
        element: getUnitFiveElement(g.name, 'CoSu'),
        combatClass,
      };
    });
  } else {
    const pets = profile.active_pets.slice(0, maxSlots);
    if (pets.length === 0) {
      const art = getPetArt('Hỏa Hồ');
      const kit = getUnitSkillKit('Hỏa Hồ', 'NguThu');
      const combatClass = getUnitCombatClass('Hỏa Hồ', 'NguThu');
      const rageCosts = getUnitRageCosts(kit, 'R');
      const maxHp = 200 + streakBonus;
      const shieldPct = (kit.passiveType === 'thorns' ? 0.2 : 0) + (combatClass === 'tank' ? 0.15 : 0);
      return [
        {
          id: 'p-0',
          slotIndex: 0,
          name: 'Hỏa Hồ Linh Thú',
          subtitle: 'Luyện Khí',
          artSrc: art.src,
          artFilter: art.filter,
          hp: maxHp,
          maxHp,
          shield: Math.round(maxHp * shieldPct),
          atk: 32 + tuViAtkBonus,
          def: 15,
          rage: (kit.passiveType === 'rage_boost' ? 50 : 30) + (combatClass === 'support' ? 10 : 0),
          skillRageCost: rageCosts.skill2Cost,
          maxRage: rageCosts.ultiCost,
          ...DEFAULT_STATUS_FIELDS,
          kit,
          vfxTheme: getUnitVfxTheme('Hỏa Hồ', 'NguThu'),
          element: getUnitFiveElement('Hỏa Hồ', 'NguThu'),
          combatClass,
        },
      ];
    }
    const petNames = pets.map((p) => p.name || p.species);
    const assistPet = assistUnlocked ? profile.assist_pet || null : null;
    const petNamesWithAssist = assistPet ? [...petNames, assistPet.name || assistPet.species] : petNames;
    const activeBonds = resolvePetGuardianBonds(petNamesWithAssist);
    const assistAura = getAssistPetAura(assistPet);

    return pets.map((p, idx) => {
      const displayName = p.name || p.species;
      const lowerName = displayName.toLowerCase();
      const art = getPetArt(p.name || p.species, p.evolution_stage);
      const baseKit = getUnitSkillKit(p.species || p.name, 'NguThu', p.skill_name);
      const combatClass = getUnitCombatClass(p.species || p.name, 'NguThu');
      const rageCosts = getUnitRageCosts(baseKit, p.rarity || 'R');

      // Cộng dồn buff chỉ số cá nhân & cường hóa kỹ năng cá nhân từ Liên Kết Hộ Mệnh + Trận Vị Phụ Trợ!
      let hpMult = assistAura ? 1 + assistAura.pct : 1;
      let atkMult = assistAura ? 1 + assistAura.pct : 1;
      let defMult = assistAura ? 1 + assistAura.pct : 1;
      let skillMultBonus = 0;
      let startShieldPct = (baseKit.passiveType === 'thorns' ? 0.2 : 0) + (combatClass === 'tank' ? 0.15 : 0);
      let startRage =
        (baseKit.passiveType === 'rage_boost' ? 50 : 25) +
        (combatClass === 'support' ? 10 : 0) +
        (idx === 3 ? 15 : 0);

      for (const bond of activeBonds) {
        if (bond.matchesUnit(lowerName)) {
          hpMult += bond.hpPct;
          atkMult += bond.atkPct;
          defMult += bond.defPct;
          skillMultBonus += bond.skillMultBonus;
          if (bond.startShieldPct) startShieldPct += bond.startShieldPct;
          if (bond.startRageBonus) startRage = Math.min(rageCosts.ultiCost, startRage + bond.startRageBonus);
        }
      }

      const kit: UnitSkillKit =
        skillMultBonus > 0
          ? {
              ...baseKit,
              skillMult: Number((baseKit.skillMult + skillMultBonus).toFixed(2)),
              ultMult: Number((baseKit.ultMult + skillMultBonus).toFixed(2)),
              skillDesc: `${baseKit.skillDesc} (✨ Hộ Mệnh +${Math.round(skillMultBonus * 100)}%)`,
              ultDesc: `${baseKit.ultDesc} (✨ Hộ Mệnh +${Math.round(skillMultBonus * 100)}%)`,
            }
          : baseKit;

      const maxHp = Math.round(Math.max(160, p.hp * 2 + streakBonus) * hpMult) + (assistAura?.flatHp || 0);
      const boosted = applySlotBonus(
        idx,
        Math.round(Math.max(24, p.atk + tuViAtkBonus) * atkMult) + (assistAura?.flatAtk || 0),
        Math.round(Math.max(10, p.def) * defMult) + (assistAura?.flatDef || 0)
      );
      return {
        id: `p-${idx}`,
        slotIndex: idx,
        name: displayName,
        subtitle: `Lv.${p.level} • ${p.rarity}`,
        artSrc: art.src,
        artFilter: art.filter,
        hp: maxHp,
        maxHp,
        shield: Math.round(maxHp * startShieldPct),
        atk: boosted.atk,
        def: boosted.def,
        rage: Math.min(rageCosts.ultiCost, startRage),
        skillRageCost: rageCosts.skill2Cost,
        maxRage: rageCosts.ultiCost,
        ...DEFAULT_STATUS_FIELDS,
        kit,
        vfxTheme: getUnitVfxTheme(p.species || p.name, 'NguThu'),
        element: getUnitFiveElement(p.species || p.name, 'NguThu'),
        combatClass,
      };
    });
  }
}

function resolveEnemyAssist(
  boss: StoryBoss,
  customEnemies?: CustomEnemySpec[],
  customEnemyAssist?: CustomEnemyAssistSpec | null
): CustomEnemyAssistSpec | null {
  if (customEnemies && customEnemies.length > 0) {
    return customEnemyAssist || null;
  }
  if (boss.stageNumber >= 4) {
    const assistPresets: CustomEnemyAssistSpec[] = [
      { name: 'Xuân Thu Thiền (Tàn Ảnh)', species: 'Xuân Thu Thiền (Tàn Ảnh)', faction: 'CoSu', effectLabel: 'Tăng +10% Công/Thủ & hồi 6% HP phe địch mỗi 2 lượt' },
      { name: 'Hỗn Độn Bạch Trạch', species: 'Bạch Trạch', faction: 'NguThu', effectLabel: 'Tạo Khiên 12% HP cho toàn đội địch mỗi 2 lượt' },
      { name: 'Vĩnh Hằng Luân Hồi Cổ', species: 'Vĩnh Hằng Luân Hồi Cổ', faction: 'CoSu', effectLabel: 'Hồi 8% HP + giải 1 debuff phe địch mỗi 2 lượt' },
    ];
    return assistPresets[(boss.stageNumber - 4) % assistPresets.length];
  }
  return null;
}

function buildEnemyTeam(boss: StoryBoss, customEnemies?: CustomEnemySpec[]): BattleUnit[] {
  if (customEnemies && customEnemies.length > 0) {
    return customEnemies.map((ce) => {
      const art = ce.faction === 'NguThu' ? getPetArt(ce.unitSpecies) : getGuArt(ce.unitSpecies);
      const kit = getUnitSkillKit(ce.unitSpecies, ce.faction, ce.skillName);
      const combatClass = getUnitCombatClass(ce.unitSpecies, ce.faction);
      const rageCosts = getUnitRageCosts(kit, ce.rarity || (ce.isBoss ? 'SSR' : 'SR'));
      const startShieldPct = (kit.passiveType === 'thorns' ? 0.15 : 0) + (combatClass === 'tank' ? 0.15 : 0);
      return {
        id: `e-${ce.slotIndex}`,
        slotIndex: ce.slotIndex,
        name: ce.name,
        subtitle: ce.subtitle,
        artSrc: art.src,
        artFilter: art.filter,
        hp: ce.maxHp,
        maxHp: ce.maxHp,
        shield: Math.round(ce.maxHp * startShieldPct),
        atk: ce.atk,
        def: ce.def,
        rage: ce.isBoss ? 25 : combatClass === 'support' ? 20 : 10,
        skillRageCost: rageCosts.skill2Cost,
        maxRage: rageCosts.ultiCost,
        ...DEFAULT_STATUS_FIELDS,
        isBoss: ce.isBoss,
        kit: {
          ...kit,
          skillName: ce.skillName || kit.skillName,
          ultName: ce.ultName || kit.ultName,
        },
        vfxTheme: getUnitVfxTheme(ce.unitSpecies, ce.faction),
        element: getUnitFiveElement(ce.unitSpecies, ce.faction),
        combatClass,
      };
    });
  }

  const fallbackBossArt = boss.faction === 'NguThu' ? getPetArt(boss.unitName) : getGuArt(boss.unitName);
  const bossArtSrc = boss.bossPortrait || fallbackBossArt.src;
  const bossArtFilter = boss.bossPortrait ? undefined : fallbackBossArt.filter;
  const bossKit = getUnitSkillKit(boss.unitName, boss.faction, boss.skillName);
  const bossClass = getUnitCombatClass(boss.unitName, boss.faction);
  const bossRarity = boss.stageNumber >= 8 ? 'UR' : boss.stageNumber >= 5 ? 'SSR' : 'SR';
  const bossRageCosts = getUnitRageCosts(bossKit, bossRarity);

  // Giảm nhẹ độ khó Cốt Truyện theo góp ý người chơi nhưng vẫn giữ thử thách đa đơn vị
  const stageScale = 1 + Math.min(0.75, (boss.stageNumber - 1) * 0.055);
  const bossHp = Math.round(boss.maxHp * 1.12 * stageScale);
  const bossAtk = Math.round(boss.atk * 1.06 * (1 + (boss.stageNumber - 1) * 0.035));
  const bossDef = Math.round(boss.def * 1.05);

  const mainBoss: BattleUnit = {
    id: 'e-1',
    slotIndex: 1,
    name: boss.bossName,
    subtitle: boss.bossRealm,
    artSrc: bossArtSrc,
    artFilter: bossArtFilter,
    hp: bossHp,
    maxHp: bossHp,
    shield: Math.round(bossHp * ((bossKit.passiveType === 'thorns' ? 0.15 : 0) + (bossClass === 'tank' ? 0.1 : 0))),
    atk: bossAtk,
    def: bossDef,
    rage: 30,
    skillRageCost: bossRageCosts.skill2Cost,
    maxRage: bossRageCosts.ultiCost,
    ...DEFAULT_STATUS_FIELDS,
    isBoss: true,
    kit: { ...bossKit, skillName: boss.skillName, ultName: boss.ultimateName },
    vfxTheme: getUnitVfxTheme(boss.unitName, boss.faction),
    element: getUnitFiveElement(boss.unitName, boss.faction),
    combatClass: bossClass,
  };

  // Đội hình Cốt Truyện 3–4 đơn vị (+ Cổ/Linh Thú Phụ Trận từ Chương 4) cho combo đa dạng
  const STORY_SQUAD_PARTNERS: Array<{
    tankName: string;
    tankSpecies: string;
    tankFaction: 'NguThu' | 'CoSu';
    backName: string;
    backSpecies: string;
    backFaction: 'NguThu' | 'CoSu';
    fourthName: string;
    fourthSpecies: string;
    fourthFaction: 'NguThu' | 'CoSu';
  }> = [
    {
      tankName: 'Bạch Cốt Thuẫn Cổ',
      tankSpecies: 'Bạch Cốt Thuẫn Cổ',
      tankFaction: 'CoSu',
      backName: 'Bích Độc Xà Cổ',
      backSpecies: 'Bích Độc Xà Cổ',
      backFaction: 'CoSu',
      fourthName: 'Thanh Liên Kiếm Cổ',
      fourthSpecies: 'Thanh Liên Kiếm Cổ',
      fourthFaction: 'CoSu',
    },
    {
      tankName: 'Băng Phách Tiên Cốt Cổ',
      tankSpecies: 'Băng Phách Tiên Cốt Cổ',
      tankFaction: 'CoSu',
      backName: 'Nguyệt Mang Cổ',
      backSpecies: 'Nguyệt Mang Cổ',
      backFaction: 'CoSu',
      fourthName: 'Hư Không Mộng Điệp Cổ',
      fourthSpecies: 'Hư Không Mộng Điệp Cổ',
      fourthFaction: 'CoSu',
    },
    {
      tankName: 'Băng Tinh Huyền Quy',
      tankSpecies: 'Huyền Quy',
      tankFaction: 'NguThu',
      backName: 'Cửu Vĩ Thiên Hồ',
      backSpecies: 'Thiên Hồ',
      backFaction: 'NguThu',
      fourthName: 'Linh Lộc Tiên Thú',
      fourthSpecies: 'Linh Lộc',
      fourthFaction: 'NguThu',
    },
    {
      tankName: 'Hỏa Kỳ Lân Thánh Thú',
      tankSpecies: 'Kỳ Lân',
      tankFaction: 'NguThu',
      backName: 'Chu Tước Thánh Điểu',
      backSpecies: 'Chu Tước',
      backFaction: 'NguThu',
      fourthName: 'Kim Sí Đại Bằng Vương',
      fourthSpecies: 'Đại Bằng',
      fourthFaction: 'NguThu',
    },
    {
      tankName: 'Vĩnh Hằng Luân Hồi Cổ',
      tankSpecies: 'Vĩnh Hằng Luân Hồi Cổ',
      tankFaction: 'CoSu',
      backName: 'Túc Mệnh Tiên Cổ',
      backSpecies: 'Túc Mệnh Tiên Cổ',
      backFaction: 'CoSu',
      fourthName: 'Lôi Đình Diệt Hồn Cổ',
      fourthSpecies: 'Lôi Đình Diệt Hồn Cổ',
      fourthFaction: 'CoSu',
    },
  ];
  const preset = STORY_SQUAD_PARTNERS[(boss.stageNumber - 1) % STORY_SQUAD_PARTNERS.length];

  const team: BattleUnit[] = [];
  // Từ Chương 1 đã có ít nhất 1 Tiền Tuyến hộ vệ đi kèm Boss (2 đơn vị); Chương 2+ có 3-4 đơn vị!
  {
    const guardArt =
      preset.tankFaction === 'NguThu' ? getPetArt(preset.tankSpecies) : getGuArt(preset.tankSpecies);
    const guardKit = getUnitSkillKit(preset.tankSpecies, preset.tankFaction);
    const guardCosts = getUnitRageCosts(guardKit, 'SR');
    const guardHp = Math.round(bossHp * (boss.stageNumber === 1 ? 0.42 : 0.54));
    team.push({
      id: 'e-0',
      slotIndex: 0,
      name: preset.tankName,
      subtitle: `Ải ${boss.stageNumber} • Tiền Tuyến`,
      artSrc: guardArt.src,
      artFilter: guardArt.filter,
      hp: guardHp,
      maxHp: guardHp,
      shield: Math.round(guardHp * 0.16),
      atk: Math.round(bossAtk * 0.72),
      def: Math.round(bossDef * 1.02),
      rage: 25,
      skillRageCost: guardCosts.skill2Cost,
      maxRage: guardCosts.ultiCost,
      ...DEFAULT_STATUS_FIELDS,
      kit: guardKit,
      vfxTheme: getUnitVfxTheme(preset.tankSpecies, preset.tankFaction),
      element: getUnitFiveElement(preset.tankSpecies, preset.tankFaction),
      combatClass: getUnitCombatClass(preset.tankSpecies, preset.tankFaction),
    });
  }

  team.push(mainBoss);

  if (boss.stageNumber >= 2) {
    const guardArt2 =
      preset.backFaction === 'NguThu' ? getPetArt(preset.backSpecies) : getGuArt(preset.backSpecies);
    const guardKit2 = getUnitSkillKit(preset.backSpecies, preset.backFaction);
    const guardCosts2 = getUnitRageCosts(guardKit2, 'SSR');
    const guardHp2 = Math.round(bossHp * 0.5);
    team.push({
      id: 'e-2',
      slotIndex: 2,
      name: preset.backName,
      subtitle: `Ải ${boss.stageNumber} • Hậu Tuyến I`,
      artSrc: guardArt2.src,
      artFilter: guardArt2.filter,
      hp: guardHp2,
      maxHp: guardHp2,
      shield: 0,
      atk: Math.round(bossAtk * 0.84),
      def: Math.round(bossDef * 0.85),
      rage: 30,
      skillRageCost: guardCosts2.skill2Cost,
      maxRage: guardCosts2.ultiCost,
      ...DEFAULT_STATUS_FIELDS,
      kit: guardKit2,
      vfxTheme: getUnitVfxTheme(preset.backSpecies, preset.backFaction),
      element: getUnitFiveElement(preset.backSpecies, preset.backFaction),
      combatClass: getUnitCombatClass(preset.backSpecies, preset.backFaction),
    });
  }

  if (boss.stageNumber >= 7) {
    const guardArt3 =
      preset.fourthFaction === 'NguThu' ? getPetArt(preset.fourthSpecies) : getGuArt(preset.fourthSpecies);
    const guardKit3 = getUnitSkillKit(preset.fourthSpecies, preset.fourthFaction);
    const guardCosts3 = getUnitRageCosts(guardKit3, 'SSR');
    const guardHp3 = Math.round(bossHp * 0.48);
    team.push({
      id: 'e-3',
      slotIndex: 3,
      name: preset.fourthName,
      subtitle: `Ải ${boss.stageNumber} • Hậu Tuyến II`,
      artSrc: guardArt3.src,
      artFilter: guardArt3.filter,
      hp: guardHp3,
      maxHp: guardHp3,
      shield: 0,
      atk: Math.round(bossAtk * 0.8),
      def: Math.round(bossDef * 0.84),
      rage: 35,
      skillRageCost: guardCosts3.skill2Cost,
      maxRage: guardCosts3.ultiCost,
      ...DEFAULT_STATUS_FIELDS,
      kit: guardKit3,
      vfxTheme: getUnitVfxTheme(preset.fourthSpecies, preset.fourthFaction),
      element: getUnitFiveElement(preset.fourthSpecies, preset.fourthFaction),
      combatClass: getUnitCombatClass(preset.fourthSpecies, preset.fourthFaction),
    });
  }

  return team;
}

function getThemeColors(theme: VfxTheme) {
  switch (theme) {
    case 'fire':
      return { bg: 'from-orange-600/45 via-red-600/35 to-amber-500/20', border: 'border-orange-400', text: 'text-amber-200', glow: 'rgba(249,115,22,0.8)', hex: '#fb923c' };
    case 'lightning':
      return { bg: 'from-purple-600/45 via-indigo-600/35 to-amber-400/25', border: 'border-amber-300', text: 'text-yellow-200', glow: 'rgba(168,85,247,0.8)', hex: '#fde047' };
    case 'ice':
      return { bg: 'from-cyan-500/45 via-sky-600/35 to-blue-900/30', border: 'border-cyan-300', text: 'text-cyan-100', glow: 'rgba(34,211,238,0.8)', hex: '#38bdf8' };
    case 'blood':
      return { bg: 'from-rose-700/50 via-purple-900/40 to-red-950/30', border: 'border-rose-400', text: 'text-rose-200', glow: 'rgba(225,29,72,0.8)', hex: '#fb7185' };
    case 'time':
      return { bg: 'from-emerald-500/40 via-amber-500/35 to-teal-900/30', border: 'border-emerald-300', text: 'text-emerald-100', glow: 'rgba(16,185,129,0.8)', hex: '#34d399' };
    default:
      return { bg: 'from-amber-500/45 via-rose-500/30 to-slate-900/30', border: 'border-amber-300', text: 'text-amber-100', glow: 'rgba(245,158,11,0.8)', hex: '#fbbf24' };
  }
}

export const TopDownBossArena: React.FC<TopDownBossArenaProps> = ({
  profile,
  boss,
  customEnemies,
  customEnemyAssist,
  arenaBadge,
  victoryTitle,
  victorySubtitle,
  onConsumeAutoBattle,
  onVictory,
  onDefeat,
  onExit,
}) => {
  const isNguThu = profile.faction === 'NguThu';
  const [playerTeam, setPlayerTeam] = useState<BattleUnit[]>(() => buildPlayerTeam(profile));
  const [enemyTeam, setEnemyTeam] = useState<BattleUnit[]>(() => buildEnemyTeam(boss, customEnemies));
  const enemyAssist = resolveEnemyAssist(boss, customEnemies, customEnemyAssist);

  const [turnSide, setTurnSide] = useState<'player' | 'enemy'>('player');
  const [turnNumber, setTurnNumber] = useState(1);
  const [activePlayerIdx, setActivePlayerIdx] = useState(0);
  const [actedPlayerIds, setActedPlayerIds] = useState<string[]>([]);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('e-1');

  const [comboGauge, setComboGauge] = useState<number>(0);
  const [enemyComboGauge, setEnemyComboGauge] = useState<number>(60);
  const [isAnimating, setIsAnimating] = useState(false);
  const [attackingIds, setAttackingIds] = useState<string[]>([]);
  const [hitIds, setHitIds] = useState<string[]>([]);
  const [activeVfx, setActiveVfx] = useState<ActiveVfxBanner | null>(null);
  const [impactFlash, setImpactFlash] = useState(false);
  const [arenaShake, setArenaShake] = useState(false);
  const [vfxEvents, setVfxEvents] = useState<VfxBurstEvent[]>([]);
  const [dashTargetMap, setDashTargetMap] = useState<Record<string, { left: number; top: number }>>({});
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [battleLog, setBattleLog] = useState<string>(
    `⚔️ ${arenaBadge || `Ải ${boss.stageNumber}`} khai chiến! Chú ý Ngũ Hành Tương Khắc (+30% sát thương)!`
  );
  const [phase, setPhase] = useState<'fighting' | 'won' | 'lost'>('fighting');
  const [autoBattle, setAutoBattle] = useState(false);
  const [autoPaidThisMatch, setAutoPaidThisMatch] = useState(false);
  const [muted, setMuted] = useState(sfx.isMuted());

  const remainingAutoCharges = getTodayAutoBattleCharges(profile);
  const handleToggleAutoBattle = () => {
    if (autoBattle) {
      setAutoBattle(false);
      return;
    }
    if (autoPaidThisMatch) {
      setAutoBattle(true);
      return;
    }
    if (remainingAutoCharges <= 0) {
      setBattleLog('⚠️ Đã hết 5 lượt AI Tự Đánh hôm nay! Hãy tự đánh tay hoặc học Bế Quan 25p nhận +2 lượt!');
      return;
    }
    if (onConsumeAutoBattle && !onConsumeAutoBattle()) {
      setBattleLog('⚠️ Đã hết lượt AI Tự Đánh hôm nay! Học 25p Pomodoro để nhận thêm +2 lượt!');
      return;
    }
    setAutoPaidThisMatch(true);
    setAutoBattle(true);
    setBattleLog(`🤖 Đã bật AI Tự Đánh (-1 lượt • Còn ${Math.max(0, remainingAutoCharges - 1)} lượt hôm nay).`);
  };

  const popupCounterRef = useRef(1);

  const { assistUnlocked } = getRealmInfo(profile);
  const alivePlayerUnits = playerTeam.filter((u) => u.hp > 0);
  const activeAssistPet = assistUnlocked ? profile.assist_pet : null;
  const activeAssistGu = assistUnlocked ? profile.assist_gu : null;
  const assistUnitRawName =
    profile.faction === 'NguThu'
      ? activeAssistPet?.name || activeAssistPet?.species || ''
      : activeAssistGu?.name || '';
  const comboUnitNames = assistUnitRawName
    ? [...alivePlayerUnits.map((u) => u.name), assistUnitRawName]
    : alivePlayerUnits.map((u) => u.name);
  const teamCombos = resolveAllTeamCombos(comboUnitNames, profile.faction);
  const [selectedComboIdx, setSelectedComboIdx] = useState(0);
  const teamCombo = teamCombos[selectedComboIdx] || teamCombos[0] || null;
  // Tích nộ chuẩn: Sát chiêu 2 Cổ (Song Cổ) cần 200 Nộ; Sát chiêu 3 Cổ / Trận Pháp 3 đơn vị cần 300 Nộ!
  const COMBO_MAX_GAUGE = teamCombo?.maxParticipants === 2 ? 200 : 300;

  const addPopup = (side: 'player' | 'enemy', slotIndex: number, text: string, color: string) => {
    const id = popupCounterRef.current++;
    setPopups((prev) => [...prev, { id, side, slotIndex, text, color }]);
    setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1050);
  };

  const triggerImpactFrame = (heavy = false) => {
    setImpactFlash(true);
    setArenaShake(true);
    setTimeout(() => setImpactFlash(false), heavy ? 130 : 80);
    setTimeout(() => setArenaShake(false), 360);
  };

  const triggerBeam = (
    _fromSide: 'player' | 'enemy',
    _fromSlot: number,
    _toSide: 'player' | 'enemy',
    _toSlot: number,
    _color: string
  ) => {
    // Đã bỏ đường line cứng khi tấn công — dùng 2D Dash Lunge + 60fps Canvas VFX!
  };

  const triggerCanvasVfx = (
    unitName: string,
    theme: VfxTheme,
    tier: 'basic' | 'skill' | 'ult' | 'combo',
    fromSide: 'player' | 'enemy',
    fromSlot: number,
    toSide: 'player' | 'enemy',
    toSlots: number[],
    attackMode?: 'melee' | 'ranged' | 'support'
  ) => {
    const f = fromSide === 'player' ? PLAYER_ISO_POS[fromSlot] : ENEMY_ISO_POS[fromSlot];
    if (!f) return;
    const style = resolveUnitVfxStyle(unitName, theme);
    const newEvents: VfxBurstEvent[] = [];
    for (const s of toSlots) {
      const t = toSide === 'player' ? PLAYER_ISO_POS[s] : ENEMY_ISO_POS[s];
      if (!t) continue;
      newEvents.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        style,
        tier,
        attackMode,
        fromX: f.left,
        fromY: f.top,
        toX: t.left,
        toY: t.top,
      });
    }
    if (newEvents.length === 0) return;
    setVfxEvents((prev) => [...prev.slice(-12), ...newEvents]);
  };

  const triggerDashLunge = (
    unitId: string,
    fromSide: 'player' | 'enemy',
    fromSlot: number,
    toSide: 'player' | 'enemy',
    toSlot: number,
    durationMs = 460
  ) => {
    const f = fromSide === 'player' ? PLAYER_ISO_POS[fromSlot] : ENEMY_ISO_POS[fromSlot];
    const t = toSide === 'player' ? PLAYER_ISO_POS[toSlot] : ENEMY_ISO_POS[toSlot];
    if (!f || !t) return;
    const lungeLeft = f.left + (t.left - f.left) * 0.42;
    const lungeTop = f.top + (t.top - f.top) * 0.42;
    setDashTargetMap((prev) => ({ ...prev, [unitId]: { left: lungeLeft, top: lungeTop } }));
    setTimeout(() => {
      setDashTargetMap((prev) => {
        const next = { ...prev };
        delete next[unitId];
        return next;
      });
    }, durationMs);
  };

  const triggerRangedCast = (
    unitId: string,
    fromSide: 'player' | 'enemy',
    fromSlot: number,
    durationMs = 420
  ) => {
    const f = fromSide === 'player' ? PLAYER_ISO_POS[fromSlot] : ENEMY_ISO_POS[fromSlot];
    if (!f) return;
    const recoilLeft = fromSide === 'player' ? f.left - 2.6 : f.left + 2.6;
    setDashTargetMap((prev) => ({ ...prev, [unitId]: { left: recoilLeft, top: f.top - 1.2 } }));
    setTimeout(() => {
      setDashTargetMap((prev) => {
        const next = { ...prev };
        delete next[unitId];
        return next;
      });
    }, durationMs);
  };

  const triggerCinematicVfx = (banner: ActiveVfxBanner, durationMs = 950) => {
    setActiveVfx(banner);
    triggerImpactFrame(true);
    setTimeout(() => setActiveVfx(null), durationMs);
  };

  useEffect(() => {
    const target = enemyTeam.find((e) => e.id === selectedTargetId && e.hp > 0);
    if (!target) {
      const firstAlive = enemyTeam.find((e) => e.hp > 0);
      if (firstAlive) setSelectedTargetId(firstAlive.id);
    }
  }, [enemyTeam, selectedTargetId]);

  const currentActor =
    playerTeam[activePlayerIdx] &&
    playerTeam[activePlayerIdx].hp > 0 &&
    !actedPlayerIds.includes(playerTeam[activePlayerIdx].id)
      ? playerTeam[activePlayerIdx]
      : playerTeam.find((u) => u.hp > 0 && !actedPlayerIds.includes(u.id)) ||
        playerTeam.find((u) => u.hp > 0);

  const computeVictoryStats = (team: BattleUnit[]): BattleVictoryStats => {
    const deaths = team.filter((u) => u.hp <= 0).length;
    const minHpRatio =
      team.length > 0 ? Math.min(...team.map((u) => Math.max(0, u.hp) / Math.max(1, u.maxHp))) : 1;
    return { turnsUsed: turnNumber, minHpRatio, deaths };
  };

  const advanceToNextPlayerOrEnemy = (
    startingActed: string[],
    nextPlayerTeam: BattleUnit[]
  ) => {
    const updatedActed = [...startingActed];
    const teamCopy = nextPlayerTeam.map((u) => ({ ...u }));
    let silencedSkipped = false;

    while (true) {
      const candidate = teamCopy.find((u) => u.hp > 0 && !updatedActed.includes(u.id));
      if (!candidate) break;
      if (candidate.silenceTurns > 0) {
        candidate.silenceTurns -= 1;
        updatedActed.push(candidate.id);
        silencedSkipped = true;
        addPopup('player', candidate.slotIndex, '🔇 CÂM LẶNG (BỎ LƯỢT)', '#cbd5e1');
        setBattleLog(`🔇 ${candidate.name} đang bị Câm Lặng, phải bỏ qua lượt hành động!`);
        continue;
      }
      if (silencedSkipped) setPlayerTeam(teamCopy);
      setActedPlayerIds(updatedActed);
      const nextIdx = teamCopy.findIndex((u) => u.id === candidate.id);
      setActivePlayerIdx(nextIdx);
      setIsAnimating(false);
      return;
    }

    if (silencedSkipped) setPlayerTeam(teamCopy);
    setActedPlayerIds([]);
    setTurnSide('enemy');
    setIsAnimating(false);
  };

  const finishPlayerUnitTurn = (
    actedId: string,
    nextPlayerTeam: BattleUnit[],
    nextEnemyTeam: BattleUnit[]
  ) => {
    if (nextEnemyTeam.every((e) => e.hp <= 0)) {
      setPhase('won');
      sfx.playVictory();
      confetti({ particleCount: 170, spread: 100, origin: { y: 0.5 } });
      setBattleLog(`🏆 Toàn thắng trước ${boss.bossName}!`);
      setTimeout(() => onVictory(computeVictoryStats(nextPlayerTeam)), 1150);
      return;
    }

    advanceToNextPlayerOrEnemy([...actedPlayerIds, actedId], nextPlayerTeam);
  };

  // SÁT CHIÊU HỢP KÍCH (COMBO MOVE)
  const executeTeamCombo = () => {
    if (isAnimating || turnSide !== 'player' || phase !== 'fighting' || !teamCombo || comboGauge < COMBO_MAX_GAUGE) {
      return;
    }

    setIsAnimating(true);
    setComboGauge((prev) => Math.max(0, prev - COMBO_MAX_GAUGE));
    sfx.playCombo();

    const nextPlayers = playerTeam.map((u) => ({ ...u }));
    const nextEnemies = enemyTeam.map((e) => ({ ...e }));
    const aliveAllies = nextPlayers.filter((u) => u.hp > 0);
    const aliveEnemies = nextEnemies.filter((e) => e.hp > 0);

    // Tạo đơn vị ảo đại diện cho Trận Vị Phụ Trợ (không ra sân, chỉ hiện hợp kích khi tung Sát Chiêu!)
    let assistActor: BattleUnit | null = null;
    let assistRawLower = '';
    if (profile.faction === 'CoSu' && activeAssistGu) {
      const ag = activeAssistGu;
      const art = getGuArt(ag.name);
      const tuViAtkBonus = (profile.cosu_realm?.stage_index || 1) * 4;
      assistRawLower = ag.name.toLowerCase();
      assistActor = {
        id: 'assist-gu',
        slotIndex: 1,
        name: `[Phụ Trợ] ${ag.name}`,
        subtitle: `${ag.chuyen} Chuyển • Phụ Trợ`,
        artSrc: art.src,
        artFilter: art.filter,
        hp: 100,
        maxHp: 100,
        shield: 0,
        atk: Math.max(24, 18 + ag.atk_bonus + tuViAtkBonus),
        def: Math.max(10, 6 + ag.def_bonus),
        rage: 0,
        skillRageCost: 50,
        maxRage: 100,
        ...DEFAULT_STATUS_FIELDS,
        kit: getUnitSkillKit(ag.name, 'CoSu', ag.skill_name),
        vfxTheme: getUnitVfxTheme(ag.name, 'CoSu'),
        element: getUnitFiveElement(ag.name, 'CoSu'),
        combatClass: getUnitCombatClass(ag.name, 'CoSu'),
      };
    } else if (profile.faction === 'NguThu' && activeAssistPet) {
      const ap = activeAssistPet;
      const rawName = ap.name || ap.species;
      const art = getPetArt(rawName, ap.evolution_stage);
      const tuViAtkBonus = (profile.nguthu_realm?.stage_index || 1) * 4;
      assistRawLower = rawName.toLowerCase();
      assistActor = {
        id: 'assist-pet',
        slotIndex: 1,
        name: `[Phụ Trợ] ${rawName}`,
        subtitle: `${ap.rarity || 'SSR'} • Phụ Trợ`,
        artSrc: art.src,
        artFilter: art.filter,
        hp: 100,
        maxHp: 100,
        shield: 0,
        atk: Math.max(24, ap.atk + tuViAtkBonus),
        def: Math.max(10, ap.def),
        rage: 0,
        skillRageCost: 50,
        maxRage: 100,
        ...DEFAULT_STATUS_FIELDS,
        kit: getUnitSkillKit(ap.species || rawName, 'NguThu', ap.skill_name),
        vfxTheme: getUnitVfxTheme(ap.species || rawName, 'NguThu'),
        element: getUnitFiveElement(ap.species || rawName, 'NguThu'),
        combatClass: getUnitCombatClass(ap.species || rawName, 'NguThu'),
      };
    }

    // Chỉ những đơn vị thuộc cặp Song (2) hoặc Tam (3) mới tham gia ra đòn (bao gồm Trận Phụ Trợ nếu khớp Sát Chiêu!)
    let comboActors: BattleUnit[] = aliveAllies;
    if (teamCombo.participantKeywords && teamCombo.participantKeywords.length > 0) {
      const matchedOnField = aliveAllies.filter((u) => {
        const lower = u.name.toLowerCase();
        return teamCombo.participantKeywords!.some((kw) => lower.includes(kw));
      });
      const assistMatches =
        Boolean(assistActor) && teamCombo.participantKeywords.some((kw) => assistRawLower.includes(kw));
      const combined = assistMatches && assistActor ? [...matchedOnField, assistActor] : matchedOnField;
      if (combined.length >= 2) {
        comboActors = teamCombo.maxParticipants
          ? combined.slice(0, teamCombo.maxParticipants)
          : combined;
      }
    } else if (assistActor && aliveAllies.length < 4) {
      comboActors = [...aliveAllies, assistActor];
    }

    setAttackingIds(comboActors.filter((a) => !a.id.startsWith('assist-')).map((a) => a.id));
    triggerCinematicVfx(
      {
        kind: 'combo',
        title: teamCombo.name,
        subtitle: `${teamCombo.subtitle} (${comboActors.map((a) => a.name).join(' + ')})`,
        theme: teamCombo.vfxTheme,
        portraits: comboActors.map((a) => ({ src: a.artSrc, filter: a.artFilter, name: a.name })),
      },
      1150
    );

    const avgAtk = comboActors.reduce((sum, a) => sum + a.atk, 0) / Math.max(1, comboActors.length);
    const hitList: string[] = [];
    let totalDealt = 0;

    setTimeout(() => {
      triggerImpactFrame(true);
      const leadAlly = comboActors.find((a) => !a.id.startsWith('assist-')) || aliveAllies[0];
      if (leadAlly) {
        triggerCanvasVfx(
          leadAlly.name,
          teamCombo.vfxTheme,
          'combo',
          'player',
          leadAlly.slotIndex,
          'enemy',
          aliveEnemies.map((e) => e.slotIndex),
          COMBAT_CLASS_META[leadAlly.combatClass].attackMode
        );
      }
      comboActors
        .filter((a) => !a.id.startsWith('assist-'))
        .forEach((a) => {
          if (aliveEnemies[0]) {
            const mode = COMBAT_CLASS_META[a.combatClass].attackMode;
            if (mode === 'melee') {
              triggerDashLunge(a.id, 'player', a.slotIndex, 'enemy', aliveEnemies[0].slotIndex, 550);
            } else {
              triggerRangedCast(a.id, 'player', a.slotIndex, 550);
            }
          }
        });
      aliveEnemies.forEach((foe) => {
        const defFactor =
          teamCombo.bonusEffect === 'massive_nuke'
            ? 0.1
            : teamCombo.bonusEffect === 'pierce_rage' || teamCombo.bonusEffect === 'stun_pierce'
            ? 0.12
            : 0.22;
        const raw = avgAtk * teamCombo.mult * (0.96 + Math.random() * 0.12);
        const dmg = Math.max(32, Math.round(raw - foe.def * defFactor));
        foe.hp = Math.max(0, foe.hp - dmg);

        if (teamCombo.bonusEffect === 'poison_lifesteal') {
          foe.poisonTurns = Math.max(foe.poisonTurns, 3);
          addPopup('enemy', foe.slotIndex, '☠️ Độc 3T', '#c084fc');
        } else if (teamCombo.bonusEffect === 'silence_break') {
          foe.silenceTurns = Math.max(foe.silenceTurns, 1);
          foe.armorBreakTurns = Math.max(foe.armorBreakTurns, 2);
          addPopup('enemy', foe.slotIndex, '🔇 Câm Lặng + Phá Giáp', '#e879f9');
        } else if (teamCombo.bonusEffect === 'freeze_shield' || teamCombo.vfxTheme === 'ice') {
          foe.frozenTurns = Math.max(foe.frozenTurns, 1);
          addPopup('enemy', foe.slotIndex, '❄️ Đóng Băng', '#38bdf8');
        } else if (teamCombo.bonusEffect === 'stun_pierce') {
          foe.stunTurns = Math.max(foe.stunTurns, 1);
          addPopup('enemy', foe.slotIndex, '💫 Choáng 1T', '#facc15');
        } else if (teamCombo.bonusEffect === 'massive_nuke') {
          foe.armorBreakTurns = Math.max(foe.armorBreakTurns, 2);
        }

        totalDealt += dmg;
        hitList.push(foe.id);
        addPopup('enemy', foe.slotIndex, `🔥 COMBO -${dmg}!`, '#fde047');
      });

      if (teamCombo.bonusEffect === 'poison_lifesteal') {
        const healEach = Math.max(18, Math.round((totalDealt * 0.35) / aliveAllies.length));
        aliveAllies.forEach((a) => {
          a.hp = Math.min(a.maxHp, a.hp + healEach);
          addPopup('player', a.slotIndex, `💚 +${healEach}`, '#4ade80');
        });
      } else if (teamCombo.bonusEffect === 'pierce_rage') {
        aliveAllies.forEach((a) => {
          a.rage = Math.min(a.maxRage, a.rage + 35);
          a.atkBuffTurns = Math.max(a.atkBuffTurns, 2);
          addPopup('player', a.slotIndex, `⚡ +35 Nộ • +Công`, '#fbbf24');
        });
      } else if (teamCombo.bonusEffect === 'team_shield') {
        aliveAllies.forEach((a) => {
          const sh = Math.round(a.maxHp * 0.35);
          a.shield += sh;
          a.defBuffTurns = Math.max(a.defBuffTurns, 2);
          a.counterTurns = Math.max(a.counterTurns, 2);
          addPopup('player', a.slotIndex, `🛡️ +${sh} • Phản Đòn`, '#38bdf8');
        });
      } else if (teamCombo.bonusEffect === 'freeze_shield') {
        aliveAllies.forEach((a) => {
          const sh = Math.round(a.maxHp * 0.3);
          a.shield += sh;
          addPopup('player', a.slotIndex, `❄️🛡️ +${sh}`, '#38bdf8');
        });
      } else if (teamCombo.bonusEffect === 'stun_pierce') {
        aliveAllies.forEach((a) => {
          a.pierceBuffTurns = Math.max(a.pierceBuffTurns, 2);
          addPopup('player', a.slotIndex, `🗡️ +Xuyên Giáp`, '#facc15');
        });
      } else if (teamCombo.bonusEffect === 'heal_cleanse') {
        aliveAllies.forEach((a) => {
          a.poisonTurns = 0;
          a.frozenTurns = 0;
          a.stunTurns = 0;
          a.armorBreakTurns = 0;
          a.silenceTurns = 0;
          const heal = Math.max(24, Math.round(a.maxHp * 0.3));
          a.hp = Math.min(a.maxHp, a.hp + heal);
          a.atkBuffTurns = Math.max(a.atkBuffTurns, 2);
          a.defBuffTurns = Math.max(a.defBuffTurns, 2);
          addPopup('player', a.slotIndex, `✨ Thanh Tẩy +${heal}`, '#34d399');
        });
      } else if (teamCombo.bonusEffect === 'massive_nuke') {
        aliveAllies.forEach((a) => {
          const heal = Math.round(a.maxHp * 0.2);
          a.hp = Math.min(a.maxHp, a.hp + heal);
          addPopup('player', a.slotIndex, `👑 +${heal} HP`, '#fbbf24');
        });
      }

      setHitIds(hitList);
      setPlayerTeam(nextPlayers);
      setEnemyTeam(nextEnemies);
      setBattleLog(`🔥 SÁT CHIÊU HỢP KÍCH [${teamCombo.name}] gây ${totalDealt} sát thương toàn sân!`);

      setTimeout(() => {
        setAttackingIds([]);
        setHitIds([]);
        if (nextEnemies.every((e) => e.hp <= 0)) {
          setPhase('won');
          sfx.playVictory();
          confetti({ particleCount: 190, spread: 105, origin: { y: 0.5 } });
          setTimeout(() => onVictory(computeVictoryStats(nextPlayers)), 1250);
        } else {
          setIsAnimating(false);
        }
      }, 950);
    }, 450);
  };

  // HÀNH ĐỘNG ĐƠN VỊ NGƯỜI CHƠI
  const executePlayerSkill = (skillType: 'basic' | 'skill' | 'guard' | 'ult') => {
    if (isAnimating || turnSide !== 'player' || phase !== 'fighting' || !currentActor) return;
    if (skillType === 'skill' && currentActor.rage < currentActor.skillRageCost) return;
    if (skillType === 'ult' && currentActor.rage < currentActor.maxRage) return;

    setIsAnimating(true);
    setAttackingIds([currentActor.id]);
    setComboGauge((prev) => Math.min(300, prev + (skillType === 'ult' ? 35 : 25)));

    const nextPlayers = playerTeam.map((u) => ({ ...u }));
    const nextEnemies = enemyTeam.map((e) => ({ ...e }));
    const actor = nextPlayers.find((u) => u.id === currentActor.id)!;
    const kit = actor.kit;
    const extraRage = kit.passiveType === 'rage_boost' ? 15 : 0;

    if (skillType === 'guard') {
      sfx.playShield();
      const shieldGain = Math.round(actor.maxHp * 0.28);
      const healGain = Math.round(actor.maxHp * 0.14);
      actor.shield += shieldGain;
      actor.hp = Math.min(actor.maxHp, actor.hp + healGain);
      actor.fortifyTurns = Math.max(actor.fortifyTurns, actor.slotIndex === 0 ? 2 : 1);
      actor.rage = Math.min(actor.maxRage, actor.rage + 30 + extraRage);

      addPopup('player', actor.slotIndex, `🛡️ +${shieldGain} • 🏰 THẾ THỦ +${healGain} HP`, '#38bdf8');
      setBattleLog(`🏰 ${actor.name} bật Thế Thủ (+35% DEF, -35% ST nhận, +${shieldGain} khiên, +${healGain} HP)!`);
      setPlayerTeam(nextPlayers);

      setTimeout(() => {
        setAttackingIds([]);
        finishPlayerUnitTurn(actor.id, nextPlayers, nextEnemies);
      }, 700);
      return;
    }

    if (skillType === 'ult') {
      sfx.playUltimate();
      triggerCinematicVfx(
        {
          kind: 'ult',
          title: kit.ultName,
          subtitle: `ĐẠI CHIÊU TUYỆT THẾ • ${actor.name}`,
          theme: actor.vfxTheme,
          portraits: [{ src: actor.artSrc, filter: actor.artFilter, name: actor.name }],
        },
        1200
      );
    } else {
      sfx.playSlash();
    }

    const delayHit = skillType === 'ult' ? 420 : 180;
    const themeHex = getThemeColors(actor.vfxTheme).hex;

    const actorClass = actor.combatClass;
    const attackMode = COMBAT_CLASS_META[actorClass].attackMode;

    const activeEffect =
      skillType === 'ult' ? kit.ultEffect : skillType === 'skill' ? kit.skillEffect : 'damage';
    const isAoe = skillType === 'ult' && kit.ultIsAoe;
    const primaryTarget =
      nextEnemies.find((e) => e.id === selectedTargetId && e.hp > 0) ||
      nextEnemies.find((e) => e.hp > 0);
    if (primaryTarget) {
      triggerBeam('player', actor.slotIndex, 'enemy', primaryTarget.slotIndex, themeHex);
      if (attackMode === 'melee') {
        triggerDashLunge(actor.id, 'player', actor.slotIndex, 'enemy', primaryTarget.slotIndex, skillType === 'ult' ? 800 : 620);
      } else {
        triggerRangedCast(actor.id, 'player', actor.slotIndex, skillType === 'ult' ? 780 : 540);
      }
    }

    setTimeout(() => {
      const targets = isAoe
        ? nextEnemies.filter((e) => e.hp > 0)
        : primaryTarget
        ? [primaryTarget]
        : [];

      if (targets.length > 0) {
        triggerCanvasVfx(
          actor.name,
          actor.vfxTheme,
          skillType,
          'player',
          actor.slotIndex,
          'enemy',
          targets.map((t) => t.slotIndex),
          attackMode
        );
      }

      const hpRatio = actor.hp / actor.maxHp;
      const berserkMult = kit.passiveType === 'berserk' ? 1 + (1 - hpRatio) * 0.45 : 1;
      const bruiserLowHpMult = actorClass === 'bruiser' && hpRatio < 0.5 ? 1.15 : 1;
      const rangedBacklineMult = actorClass === 'ranged' && actor.slotIndex >= 2 ? 1.1 : 1;
      const atkBuffMult = actor.atkBuffTurns > 0 ? 1.3 : 1.0;
      const mult =
        (skillType === 'ult' ? kit.ultMult : skillType === 'skill' ? kit.skillMult : 1.0) *
        berserkMult *
        bruiserLowHpMult *
        rangedBacklineMult *
        atkBuffMult;

      if (skillType === 'basic') actor.rage = Math.min(actor.maxRage, actor.rage + 35 + extraRage);
      if (skillType === 'skill')
        actor.rage = Math.min(actor.maxRage, Math.max(0, actor.rage - actor.skillRageCost) + extraRage);
      if (skillType === 'ult') actor.rage = extraRage;

      const hitList: string[] = [];
      let totalDealt = 0;
      let anyBigHit = false;

      targets.forEach((t, tIdx) => {
        // Hậu Tuyến I (slot 2) được +15% Crit! Linh Xạ (ranged) được +12% Crit & +18% ST Bạo!
        const slotCritBonus = actor.slotIndex === 2 ? 0.15 : 0;
        const classCritBonus = actorClass === 'ranged' ? 0.12 : 0;
        const critBuffBonus = actor.pierceBuffTurns > 0 ? 0.2 : 0;
        const critChance =
          (skillType === 'ult' ? 0.35 : 0.18) +
          slotCritBonus +
          classCritBonus +
          critBuffBonus +
          (kit.passiveType === 'crit_master' ? 0.25 : 0);
        const isCrit = Math.random() < critChance;
        const critMult = isCrit
          ? (kit.passiveType === 'crit_master' ? 1.7 : 1.45) + (actorClass === 'ranged' ? 0.18 : 0)
          : 1.0;

        // Ngũ Hành Tương Khắc (+30% / -15%)
        const elAdv = getElementAdvantage(actor.element, t.element);

        // Phá Giáp giảm DEF, Phá Quân (bruiser) xuyên thêm 15% DEF
        let defFactor = t.armorBreakTurns > 0 ? 0.2 : 0.35;
        if (activeEffect === 'pierce') defFactor *= 0.5;
        if (kit.passiveType === 'armor_pierce') defFactor *= 0.6;
        if (actorClass === 'bruiser') defFactor *= 0.85;
        if (actor.atkBuffTurns > 0) defFactor *= 0.65;
        if (actor.pierceBuffTurns > 0) defFactor *= 0.55;

        // Thế Thủ / Buff DEF / Huyền Giáp (tank) giảm sát thương nhận
        const targetDefBoost = t.fortifyTurns > 0 || t.defBuffTurns > 0 ? 1.35 : 1.0;
        const targetDmgReduce =
          (t.fortifyTurns > 0 ? 0.65 : t.defBuffTurns > 0 ? 0.75 : 1.0) *
          (t.combatClass === 'tank' ? 0.88 : 1.0);

        // Đánh vào địch đang Đóng Băng tăng +20% sát thương phá băng
        const shatterMult = t.frozenTurns > 0 ? 1.2 : 1.0;

        const raw =
          actor.atk *
          mult *
          critMult *
          elAdv.mult *
          shatterMult *
          targetDmgReduce *
          (0.94 + Math.random() * 0.12);
        const dmg = Math.max(14, Math.round(raw - t.def * targetDefBoost * defFactor));
        if (t.hp - dmg <= 0 && t.kit.passiveType === 'undying' && !t.usedUndying) {
          t.usedUndying = true;
          t.hp = Math.max(1, Math.round(t.maxHp * 0.18));
          sfx.playHeal();
          addPopup('enemy', t.slotIndex, '🔥 NIẾT BÀN BẤT TỬ!', '#f97316');
        } else {
          t.hp = Math.max(0, t.hp - dmg);
        }
        t.rage = Math.min(t.maxRage, t.rage + 15);
        totalDealt += dmg;
        hitList.push(t.id);

        if (isCrit || elAdv.relation === 'counter' || skillType === 'ult') anyBigHit = true;

        // Trạng thái chiến đấu nâng cao
        if (activeEffect === 'poison' || kit.passiveType === 'poison_master') {
          t.poisonTurns = Math.max(t.poisonTurns, 2);
        }
        if (activeEffect === 'detonate_dot' && t.hp > 0) {
          if (t.poisonTurns > 0) {
            const detDmg = Math.min(
              Math.round(actor.atk * 3.5),
              Math.max(25, Math.round(t.maxHp * 0.11 * t.poisonTurns))
            );
            if (t.hp - detDmg <= 0 && t.kit.passiveType === 'undying' && !t.usedUndying) {
              t.usedUndying = true;
              t.hp = Math.max(1, Math.round(t.maxHp * 0.18));
              addPopup('enemy', t.slotIndex, '🔥 NIẾT BÀN BẤT TỬ!', '#f97316');
            } else {
              t.hp = Math.max(0, t.hp - detDmg);
            }
            t.poisonTurns = 0;
            totalDealt += detDmg;
            addPopup('enemy', t.slotIndex, `💥 KÍCH NỔ -${detDmg}!`, '#f43f5e');
          } else {
            t.poisonTurns = 2;
          }
        }
        if (activeEffect === 'rage_drain' && t.hp > 0) {
          t.rage = Math.max(0, t.rage - 35);
          actor.rage = Math.min(actor.maxRage, actor.rage + 20);
          addPopup('enemy', t.slotIndex, '⚡ -35 NỘ!', '#a855f7');
        }
        if ((activeEffect === 'pierce' || activeEffect === 'rage_drain') && skillType !== 'basic') {
          t.armorBreakTurns = Math.max(t.armorBreakTurns, 2);
        }
        if (activeEffect === 'silence' && t.hp > 0 && (!isAoe || tIdx === 0 || Math.random() < 0.55)) {
          t.silenceTurns = Math.max(t.silenceTurns, 1);
          addPopup('enemy', t.slotIndex, '🔇 CÂM LẶNG!', '#cbd5e1');
        }
        if (skillType !== 'basic' && actor.element === 'Thuy' && Math.random() < 0.35) {
          t.frozenTurns = Math.max(t.frozenTurns, 1);
          sfx.playFreeze();
          addPopup('enemy', t.slotIndex, '❄️ ĐÓNG BĂNG!', '#67e8f9');
        } else if (
          skillType !== 'basic' &&
          (actor.element === 'Kim' || actor.element === 'Tho') &&
          Math.random() < 0.28
        ) {
          t.stunTurns = Math.max(t.stunTurns, 1);
          addPopup('enemy', t.slotIndex, '💫 CHOÁNG!', '#fde047');
        }

        const dmgLabel =
          elAdv.relation === 'counter'
            ? `⚡ KHẮC -${dmg}!`
            : isCrit
            ? `💥 BẠO -${dmg}!`
            : `-${dmg}`;

        addPopup(
          'enemy',
          t.slotIndex,
          dmgLabel,
          elAdv.relation === 'counter' ? '#fde047' : isCrit ? '#fb923c' : '#a5f3fc'
        );
      });

      if (anyBigHit) {
        if (skillType !== 'ult') sfx.playCrit();
        triggerImpactFrame(skillType === 'ult');
      }

      const lifestealRate =
        (activeEffect === 'lifesteal' ? 0.38 : 0) +
        (kit.passiveType === 'lifesteal' ? 0.22 : 0) +
        (actorClass === 'bruiser' ? 0.1 : 0);
      if (lifestealRate > 0 && totalDealt > 0) {
        const heal = Math.max(10, Math.round(totalDealt * lifestealRate));
        actor.hp = Math.min(actor.maxHp, actor.hp + heal);
        sfx.playHeal();
        addPopup('player', actor.slotIndex, `💚 +${heal} HP`, '#4ade80');
      }

      // Nội tại Class Linh Y (Hỗ Trợ): đánh thường hồi 5% HP đồng đội yếu nhất, chiêu thức +6% HP & +8% Khiên
      const supportHealMult = actor.slotIndex === 3 ? 1.12 : 1.0;
      if (actorClass === 'support') {
        const lowestAlly = nextPlayers
          .filter((p) => p.hp > 0)
          .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (lowestAlly) {
          const baseHealPct = skillType === 'basic' ? 0.05 : 0.06;
          const sHeal = Math.max(10, Math.round(lowestAlly.maxHp * baseHealPct * supportHealMult));
          lowestAlly.hp = Math.min(lowestAlly.maxHp, lowestAlly.hp + sHeal);
          if (skillType !== 'basic') {
            const sShield = Math.round(lowestAlly.maxHp * 0.08 * supportHealMult);
            lowestAlly.shield += sShield;
            addPopup('player', lowestAlly.slotIndex, `✨ +${sHeal}HP • 🛡️+${sShield}`, '#34d399');
          } else {
            addPopup('player', lowestAlly.slotIndex, `✨ +${sHeal}HP (Linh Y)`, '#34d399');
          }
          if (lowestAlly.slotIndex !== actor.slotIndex) {
            triggerCanvasVfx(
              actor.name,
              actor.vfxTheme,
              'basic',
              'player',
              actor.slotIndex,
              'player',
              [lowestAlly.slotIndex],
              'support'
            );
          }
        }
      }

      if (activeEffect === 'shield_strike') {
        const sh = Math.round(actor.maxHp * (skillType === 'ult' ? 0.32 : 0.22));
        actor.shield += sh;
        sfx.playShield();
        addPopup('player', actor.slotIndex, `🛡️ +${sh}`, '#38bdf8');
      }

      if (activeEffect === 'taunt_fortify') {
        const sh = Math.round(actor.maxHp * 0.24);
        actor.tauntTurns = Math.max(actor.tauntTurns, skillType === 'ult' ? 3 : 2);
        actor.tauntHitsLeft = 3;
        actor.fortifyTurns = Math.max(actor.fortifyTurns, 2);
        actor.shield += sh;
        sfx.playShield();
        addPopup('player', actor.slotIndex, `🎯 KHIÊU KHÍCH 3 ĐÒN • 🏰 THẾ THỦ +${sh}`, '#38bdf8');
      }

      if (activeEffect === 'fortify_stance') {
        const sh = Math.round(actor.maxHp * 0.3);
        actor.fortifyTurns = Math.max(actor.fortifyTurns, 2);
        actor.shield += sh;
        sfx.playShield();
        addPopup('player', actor.slotIndex, `🏰 THẾ THỦ +${sh}`, '#38bdf8');
      }

      if (activeEffect === 'buff_team_atk') {
        const dur = skillType === 'ult' ? 3 : 2;
        sfx.playCrit();
        nextPlayers.filter((p) => p.hp > 0).forEach((ally) => {
          ally.atkBuffTurns = Math.max(ally.atkBuffTurns, dur);
          addPopup('player', ally.slotIndex, '⚔️ +30% ATK & XUYÊN!', '#fbbf24');
        });
      }

      if (activeEffect === 'buff_team_def') {
        const dur = skillType === 'ult' ? 3 : 2;
        sfx.playShield();
        nextPlayers.filter((p) => p.hp > 0).forEach((ally) => {
          ally.defBuffTurns = Math.max(ally.defBuffTurns, dur);
          const sh = Math.round(ally.maxHp * 0.14);
          ally.shield += sh;
          addPopup('player', ally.slotIndex, `🛡️ +35% DEF & +${sh}`, '#38bdf8');
        });
      }

      if (activeEffect === 'buff_team_pierce') {
        const dur = skillType === 'ult' ? 3 : 2;
        sfx.playCrit();
        nextPlayers.filter((p) => p.hp > 0).forEach((ally) => {
          ally.pierceBuffTurns = Math.max(ally.pierceBuffTurns, dur);
          addPopup('player', ally.slotIndex, '🎯 +45% XUYÊN & BẠO!', '#c084fc');
        });
      }

      if (activeEffect === 'team_heal') {
        sfx.playHeal();
        const aliveAllies = nextPlayers.filter((p) => p.hp > 0);
        if (skillType === 'ult') {
          aliveAllies.forEach((ally) => {
            const h = Math.round(ally.maxHp * 0.24);
            ally.hp = Math.min(ally.maxHp, ally.hp + h);
            addPopup('player', ally.slotIndex, `💚 +${h}`, '#4ade80');
          });
        } else {
          const lowest = aliveAllies.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          if (lowest) {
            const h = Math.round(lowest.maxHp * 0.2);
            lowest.hp = Math.min(lowest.maxHp, lowest.hp + h);
            addPopup('player', lowest.slotIndex, `💚 +${h}`, '#4ade80');
          }
        }
      }

      if (activeEffect === 'cleanse_rage') {
        sfx.playHeal();
        nextPlayers.filter((p) => p.hp > 0).forEach((ally) => {
          ally.poisonTurns = 0;
          ally.frozenTurns = 0;
          ally.stunTurns = 0;
          ally.armorBreakTurns = 0;
          ally.silenceTurns = 0;
          const h = Math.round(ally.maxHp * 0.18);
          ally.hp = Math.min(ally.maxHp, ally.hp + h);
          ally.rage = Math.min(ally.maxRage, ally.rage + 25);
          addPopup('player', ally.slotIndex, `✨ THANH TẨY +${h}HP • +25 NỘ!`, '#4ade80');
        });
      }

      if (activeEffect === 'revive_heal') {
        sfx.playHeal();
        nextPlayers.filter((p) => p.hp > 0).forEach((ally) => {
          const h = Math.round(ally.maxHp * 0.24);
          ally.hp = Math.min(ally.maxHp, ally.hp + h);
          addPopup('player', ally.slotIndex, `💚 +${h}`, '#4ade80');
        });
        const fallen = nextPlayers.find((p) => p.hp <= 0);
        if (fallen) {
          fallen.hp = Math.max(1, Math.round(fallen.maxHp * 0.42));
          fallen.rage = 30;
          fallen.poisonTurns = 0;
          fallen.frozenTurns = 0;
          fallen.stunTurns = 0;
          fallen.armorBreakTurns = 0;
          fallen.silenceTurns = 0;
          addPopup('player', fallen.slotIndex, `🌟 HỒI SINH (${fallen.hp} HP)!`, '#fde047');
        }
      }

      if (activeEffect === 'counter_stance') {
        const sh = Math.round(actor.maxHp * 0.22);
        actor.counterTurns = Math.max(actor.counterTurns, 2);
        actor.shield += sh;
        sfx.playShield();
        addPopup('player', actor.slotIndex, `↩️ PHẢN KÍCH 2 LƯỢT • +${sh}`, '#38bdf8');
      }

      // Đánh Ké / Hiệp Chiến (Follow-up Assist): đồng đội có nội tại assist_followup lao ra bồi đòn
      const followTarget =
        primaryTarget && primaryTarget.hp > 0
          ? primaryTarget
          : nextEnemies.find((e) => e.hp > 0);
      if (followTarget && followTarget.hp > 0) {
        nextPlayers
          .filter((ally) => ally.id !== actor.id && ally.hp > 0 && ally.kit.passiveType === 'assist_followup')
          .forEach((ally) => {
            if (followTarget.hp > 0 && Math.random() < 0.6) {
              const aDmg = Math.max(14, Math.round(ally.atk * 0.55 - followTarget.def * 0.25));
              if (followTarget.hp - aDmg <= 0 && followTarget.kit.passiveType === 'undying' && !followTarget.usedUndying) {
                followTarget.usedUndying = true;
                followTarget.hp = Math.max(1, Math.round(followTarget.maxHp * 0.18));
                addPopup('enemy', followTarget.slotIndex, '🔥 NIẾT BÀN BẤT TỬ!', '#f97316');
              } else {
                followTarget.hp = Math.max(0, followTarget.hp - aDmg);
              }
              ally.rage = Math.min(ally.maxRage, ally.rage + 10);
              totalDealt += aDmg;
              triggerBeam('player', ally.slotIndex, 'enemy', followTarget.slotIndex, '#fde047');
              addPopup('enemy', followTarget.slotIndex, `🦅 HIỆP CHIẾN -${aDmg}!`, '#fde047');
            }
          });
      }

      const moveLabel =
        skillType === 'ult'
          ? `⚡ ${kit.ultName}`
          : skillType === 'skill'
          ? `✨ ${kit.skillName}`
          : `⚔️ ${kit.basicName}`;

      setBattleLog(
        `${actor.name} tung [${moveLabel}] gây ${totalDealt} sát thương${isAoe ? ' toàn sân' : ''}!`
      );
      setHitIds(hitList);
      setPlayerTeam(nextPlayers);
      setEnemyTeam(nextEnemies);

      setTimeout(() => {
        setAttackingIds([]);
        setHitIds([]);
        finishPlayerUnitTurn(actor.id, nextPlayers, nextEnemies);
      }, 820);
    }, delayHit);
  };

  // LƯỢT PHE ĐỊCH (CÓ KIỂM TRA ĐÓNG BĂNG / CHOÁNG / PHÁ GIÁP)
  useEffect(() => {
    if (turnSide !== 'enemy' || phase !== 'fighting') return;

    let cancelled = false;
    setIsAnimating(true);

    const runEnemyTurns = async () => {
      let curPlayers = playerTeam.map((u) => ({ ...u }));
      let curEnemies = enemyTeam.map((e) => ({ ...e }));

      for (const foe of curEnemies) {
        if (foe.hp > 0 && foe.poisonTurns > 0) {
          const dotDmg = Math.max(16, Math.round(foe.maxHp * 0.07));
          foe.hp = Math.max(0, foe.hp - dotDmg);
          foe.poisonTurns -= 1;
          addPopup('enemy', foe.slotIndex, `☠️ -${dotDmg}`, '#a855f7');
        }
        if (foe.armorBreakTurns > 0) foe.armorBreakTurns -= 1;
      }
      setEnemyTeam([...curEnemies]);

      if (curEnemies.every((e) => e.hp <= 0)) {
        if (!cancelled) {
          setPhase('won');
          sfx.playVictory();
          confetti({ particleCount: 160, spread: 95, origin: { y: 0.5 } });
          setBattleLog(`🏆 Độc / Hỏa diễm đã kết liễu ${boss.bossName}!`);
          setIsAnimating(false);
          setTimeout(onVictory, 1000);
        }
        return;
      }

      const aliveEnemies = curEnemies.filter((e) => e.hp > 0);
      let nextEnemyCombo = enemyComboGauge;

      // 0. PHỤ TRẬN PHE ĐỊCH (nếu có) hỗ trợ định kỳ vào các lượt chẵn
      if (enemyAssist && turnNumber % 2 === 0 && aliveEnemies.length > 0) {
        aliveEnemies.forEach((e) => {
          const heal = Math.round(e.maxHp * 0.06);
          const sh = Math.round(e.maxHp * 0.1);
          e.hp = Math.min(e.maxHp, e.hp + heal);
          e.shield += sh;
          addPopup('enemy', e.slotIndex, `✨ ${enemyAssist.name} +${sh}🛡️`, '#fbbf24');
        });
        setEnemyTeam([...curEnemies]);
        setBattleLog(`✨ Phụ Trận Địch [${enemyAssist.name}] kích hoạt trợ chiến (+Khiên & Hồi phục)!`);
        await new Promise((r) => setTimeout(r, 380));
        if (cancelled) return;
      }

      // 1. KIỂM TRA SÁT CHIÊU HỢP KÍCH CỦA PHE ĐỊCH (khi đủ 260 nộ và còn >= 2 đơn vị sống!)
      const enemyComboMove = resolveAllTeamCombos(
        aliveEnemies.map((e) => e.name),
        boss.faction
      )[0];
      if (enemyComboMove && aliveEnemies.length >= 2 && nextEnemyCombo >= 260) {
        nextEnemyCombo = 0;
        setEnemyComboGauge(0);
        sfx.playCombo();
        setAttackingIds(aliveEnemies.map((e) => e.id));
        triggerCinematicVfx(
          {
            kind: 'combo',
            title: `⚠️ ĐỊCH HỢP KÍCH: ${enemyComboMove.name}`,
            subtitle: enemyComboMove.subtitle,
            theme: enemyComboMove.vfxTheme,
            portraits: aliveEnemies.map((e) => ({ src: e.artSrc, filter: e.artFilter, name: e.name })),
          },
          1050
        );
        await new Promise((r) => setTimeout(r, 420));
        if (cancelled) return;

        const leadFoe = aliveEnemies[0];
        const alivePlayersNow = curPlayers.filter((p) => p.hp > 0);
        triggerCanvasVfx(
          leadFoe.name,
          enemyComboMove.vfxTheme,
          'combo',
          'enemy',
          leadFoe.slotIndex,
          'player',
          alivePlayersNow.map((p) => p.slotIndex),
          COMBAT_CLASS_META[leadFoe.combatClass].attackMode
        );
        const avgFoeAtk =
          aliveEnemies.reduce((s, e) => s + e.atk, 0) / Math.max(1, aliveEnemies.length);
        const comboHitList: string[] = [];
        let comboTotalDmg = 0;
        for (const pt of alivePlayersNow) {
          const raw = avgFoeAtk * Math.min(2.15, enemyComboMove.mult * 0.68) * (0.95 + Math.random() * 0.12);
          const dmgBeforeShield = Math.max(18, Math.round(raw - pt.def * 0.25));
          let dmg = dmgBeforeShield;
          if (pt.shield > 0) {
            const abs = Math.min(pt.shield, dmg);
            pt.shield -= abs;
            dmg -= abs;
          }
          if (pt.hp - dmg <= 0 && pt.kit.passiveType === 'undying' && !pt.usedUndying) {
            pt.usedUndying = true;
            pt.hp = Math.max(1, Math.round(pt.maxHp * 0.18));
            addPopup('player', pt.slotIndex, '🔥 NIẾT BÀN BẤT TỬ!', '#f97316');
          } else {
            pt.hp = Math.max(0, pt.hp - dmg);
          }
          pt.rage = Math.min(pt.maxRage, pt.rage + 22);
          if (enemyComboMove.bonusEffect === 'poison_lifesteal') pt.poisonTurns = Math.max(pt.poisonTurns, 2);
          if (enemyComboMove.bonusEffect === 'silence_break') {
            pt.silenceTurns = Math.max(pt.silenceTurns, 1);
            pt.armorBreakTurns = Math.max(pt.armorBreakTurns, 2);
          }
          if (enemyComboMove.bonusEffect === 'freeze_shield') pt.frozenTurns = Math.max(pt.frozenTurns, 1);
          if (enemyComboMove.bonusEffect === 'stun_pierce') pt.stunTurns = Math.max(pt.stunTurns, 1);
          comboTotalDmg += dmg;
          comboHitList.push(pt.id);
          addPopup('player', pt.slotIndex, `🔥 ĐỊCH COMBO -${dmg}!`, '#f43f5e');
        }
        if (enemyComboMove.bonusEffect === 'team_shield' || enemyComboMove.bonusEffect === 'freeze_shield') {
          aliveEnemies.forEach((e) => {
            e.shield += Math.round(e.maxHp * 0.18);
          });
        } else if (enemyComboMove.bonusEffect === 'heal_cleanse') {
          aliveEnemies.forEach((e) => {
            e.hp = Math.min(e.maxHp, e.hp + Math.round(e.maxHp * 0.15));
          });
        }
        setHitIds(comboHitList);
        setPlayerTeam([...curPlayers]);
        setEnemyTeam([...curEnemies]);
        setBattleLog(`⚠️ PHE ĐỊCH KÍCH HOẠT [${enemyComboMove.name}] gây ${comboTotalDmg} sát thương toàn sân!`);
        await new Promise((r) => setTimeout(r, 900));
        if (cancelled) return;
        setAttackingIds([]);
        setHitIds([]);
      }

      // Hàm AI chọn mục tiêu thông minh: Ưu tiên tuyệt đối Tuyến Đầu đang bật KHIÊU KHÍCH!
      const pickSmartTarget = (attacker: BattleUnit, candidates: BattleUnit[]): BattleUnit => {
        const activeTaunter = candidates.find((pt) => pt.hp > 0 && pt.tauntTurns > 0 && pt.tauntHitsLeft > 0);
        if (activeTaunter) return activeTaunter;
        let best = candidates[0];
        let bestScore = -9999;
        for (const pt of candidates) {
          const hpRatio = pt.hp / Math.max(1, pt.maxHp);
          const elAdv = getElementAdvantage(attacker.element, pt.element);
          let score = 0;
          // 1. Ưu tiên tuyệt đối kết liễu mục tiêu máu thấp (< 35% HP hoặc có thể hạ gục ngay)
          if (hpRatio <= 0.35) score += 125;
          else if (hpRatio <= 0.55) score += 45;
          if (pt.hp + pt.shield <= attacker.atk * 1.45) score += 140;
          // 2. Khắc chế Ngũ Hành (+30% sát thương)
          if (elAdv.mult > 1) score += 50;
          else if (elAdv.mult < 1) score -= 25;
          // 3. Nhắm vào mục tiêu đang bị Phá Giáp hoặc sát thương chủ lực / sắp đầy Nộ Ulti
          if (pt.armorBreakTurns > 0) score += 38;
          if (pt.rage >= 75) score += 35;
          if (pt.kit.ultEffect === 'team_heal' || pt.kit.skillEffect === 'lifesteal') score += 32;
          score += Math.round(pt.atk * 0.35);
          // 4. Tiền Tuyến (slot 0-1) đặc biệt Huyền Giáp / Phá Quân thu hút hỏa lực bảo vệ Hậu Tuyến!
          if (pt.slotIndex <= 1 && hpRatio > 0.38) {
            score += pt.combatClass === 'tank' ? 32 : pt.combatClass === 'bruiser' ? 18 : 12;
          } else if (pt.combatClass === 'tank' && hpRatio > 0.35) {
            score += 20;
          }
          score += Math.random() * 14;
          if (score > bestScore) {
            bestScore = score;
            best = pt;
          }
        }
        return best;
      };

      for (const foe of aliveEnemies) {
        if (cancelled) return;
        const alivePlayers = curPlayers.filter((p) => p.hp > 0);
        if (alivePlayers.length === 0) break;

        // Kiểm tra Đóng Băng hoặc Choáng -> Mất lượt!
        if (foe.frozenTurns > 0) {
          foe.frozenTurns -= 1;
          addPopup('enemy', foe.slotIndex, '❄️ BỊ ĐÓNG BĂNG (MẤT LƯỢT)', '#67e8f9');
          setBattleLog(`❄️ ${foe.name} đang bị Đóng Băng, không thể hành động!`);
          setEnemyTeam([...curEnemies]);
          await new Promise((r) => setTimeout(r, 500));
          continue;
        }
        if (foe.stunTurns > 0) {
          foe.stunTurns -= 1;
          addPopup('enemy', foe.slotIndex, '💫 BỊ CHOÁNG (MẤT LƯỢT)', '#fde047');
          setBattleLog(`💫 ${foe.name} bị Choáng, bỏ qua lượt này!`);
          setEnemyTeam([...curEnemies]);
          await new Promise((r) => setTimeout(r, 500));
          continue;
        }
        if (foe.silenceTurns > 0) {
          foe.silenceTurns -= 1;
          addPopup('enemy', foe.slotIndex, '🔇 CÂM LẶNG (BỎ LƯỢT)', '#cbd5e1');
          setBattleLog(`🔇 ${foe.name} bị Câm Lặng, phải bỏ lượt!`);
          setEnemyTeam([...curEnemies]);
          await new Promise((r) => setTimeout(r, 500));
          continue;
        }

        await new Promise((r) => setTimeout(r, 360));
        if (cancelled) return;

        setAttackingIds([foe.id]);
        const lowestAllyRatio = Math.min(...aliveEnemies.map((e) => e.hp / Math.max(1, e.maxHp)));
        const smartTarget = pickSmartTarget(foe, alivePlayers);
        const canExecute = smartTarget.hp + smartTarget.shield <= foe.atk * 1.5;

        // Quyết định chiêu thức thông minh: Dùng Ult khi đủ maxRage (100-125); dùng Skill khi đủ skillRageCost (50-70)
        const useUlt = foe.rage >= foe.maxRage;
        const wantHealOrShield =
          (foe.kit.skillEffect === 'team_heal' || foe.kit.skillEffect === 'shield_strike') &&
          lowestAllyRatio < 0.72;
        const useSkill =
          !useUlt &&
          foe.rage >= foe.skillRageCost &&
          (canExecute || wantHealOrShield || foe.rage < foe.maxRage - 20);

        if (useUlt) {
          sfx.playUltimate();
          triggerCinematicVfx(
            {
              kind: 'ult',
              title: foe.kit.ultName,
              subtitle: `BOSS ĐẠI CHIÊU • ${foe.name}`,
              theme: foe.vfxTheme,
              portraits: [{ src: foe.artSrc, filter: foe.artFilter, name: foe.name }],
            },
            850
          );
          await new Promise((r) => setTimeout(r, 320));
          if (cancelled) return;
        } else if (useSkill) {
          sfx.playCrit();
        } else {
          sfx.playSlash();
        }

        const targets = useUlt && foe.kit.ultIsAoe ? alivePlayers : [smartTarget];
        const activeEffect = useUlt ? foe.kit.ultEffect : useSkill ? foe.kit.skillEffect : 'damage';
        const foeMode = COMBAT_CLASS_META[foe.combatClass].attackMode;

        triggerBeam('enemy', foe.slotIndex, 'player', targets[0].slotIndex, '#f43f5e');
        if (foeMode === 'melee') {
          triggerDashLunge(foe.id, 'enemy', foe.slotIndex, 'player', targets[0].slotIndex, useUlt ? 760 : 600);
        } else {
          triggerRangedCast(foe.id, 'enemy', foe.slotIndex, useUlt ? 740 : 520);
        }
        triggerCanvasVfx(
          foe.name,
          foe.vfxTheme,
          useUlt ? 'ult' : useSkill ? 'skill' : 'basic',
          'enemy',
          foe.slotIndex,
          'player',
          targets.map((t) => t.slotIndex),
          foeMode
        );

        const foeLowHpBruiser = foe.combatClass === 'bruiser' && foe.hp / foe.maxHp < 0.5 ? 1.15 : 1.0;
        const foeRangedBack = foe.combatClass === 'ranged' && foe.slotIndex >= 2 ? 1.1 : 1.0;
        const mult = (useUlt
          ? Math.max(1.68, foe.kit.ultMult * 0.82)
          : useSkill
          ? Math.max(1.38, foe.kit.skillMult * 0.86)
          : 1.05) *
          (foe.atkBuffTurns > 0 ? 1.25 : 1.0) *
          foeLowHpBruiser *
          foeRangedBack;
        if (useUlt) foe.rage = 0;
        else if (useSkill) foe.rage = Math.max(0, foe.rage - foe.skillRageCost);
        else foe.rage = Math.min(foe.maxRage, foe.rage + 35);

        nextEnemyCombo = Math.min(260, nextEnemyCombo + (useUlt ? 55 : useSkill ? 42 : 32));
        setEnemyComboGauge(nextEnemyCombo);

        const hitList: string[] = [];
        let totalDealtByFoe = 0;
        targets.forEach((pt, tIdx) => {
          const elAdv = getElementAdvantage(foe.element, pt.element);
          let defFactor =
            activeEffect === 'pierce' ? 0.16 : pt.armorBreakTurns > 0 ? 0.2 : 0.34;
          if (foe.pierceBuffTurns > 0) defFactor *= 0.6;
          if (foe.combatClass === 'bruiser') defFactor *= 0.85;
          const ptDefBoost = pt.fortifyTurns > 0 || pt.defBuffTurns > 0 ? 1.35 : 1.0;
          const ptDmgReduce =
            (pt.fortifyTurns > 0 ? 0.65 : pt.defBuffTurns > 0 ? 0.75 : 1.0) *
            (pt.combatClass === 'tank' ? 0.88 : 1.0);

          const raw = foe.atk * mult * elAdv.mult * ptDmgReduce * (0.94 + Math.random() * 0.14);
          const dmgBeforeShield = Math.max(12, Math.round(raw - pt.def * ptDefBoost * defFactor));
          let dmg = dmgBeforeShield;
          if (pt.shield > 0) {
            const absorbed = Math.min(pt.shield, dmg);
            pt.shield -= absorbed;
            dmg -= absorbed;
          }
          if (pt.hp - dmg <= 0 && pt.kit.passiveType === 'undying' && !pt.usedUndying) {
            pt.usedUndying = true;
            pt.hp = Math.max(1, Math.round(pt.maxHp * 0.18));
            addPopup('player', pt.slotIndex, '🔥 NIẾT BÀN BẤT TỬ!', '#f97316');
          } else {
            pt.hp = Math.max(0, pt.hp - dmg);
          }
          pt.rage = Math.min(pt.maxRage, pt.rage + 18);
          totalDealtByFoe += dmg;
          hitList.push(pt.id);

          if (pt.tauntTurns > 0 && pt.tauntHitsLeft > 0) {
            pt.tauntHitsLeft -= 1;
            if (pt.tauntHitsLeft <= 0) pt.tauntTurns = 0;
          }

          if (activeEffect === 'poison' && pt.hp > 0) {
            pt.poisonTurns = Math.max(pt.poisonTurns, 2);
          }
          if (activeEffect === 'detonate_dot' && pt.hp > 0) {
            if (pt.poisonTurns > 0) {
              const detDmg = Math.min(Math.round(foe.atk * 2.5), Math.max(20, Math.round(pt.maxHp * 0.09 * pt.poisonTurns)));
              pt.hp = Math.max(1, pt.hp - detDmg);
              pt.poisonTurns = 0;
              addPopup('player', pt.slotIndex, `💥 KÍCH NỔ -${detDmg}`, '#f43f5e');
            } else {
              pt.poisonTurns = 2;
            }
          }
          if (activeEffect === 'rage_drain' && pt.hp > 0) {
            pt.rage = Math.max(0, pt.rage - 30);
            foe.rage = Math.min(foe.maxRage, foe.rage + 15);
            addPopup('player', pt.slotIndex, '⚡ -30 NỘ!', '#a855f7');
          }
          if ((activeEffect === 'pierce' || activeEffect === 'rage_drain') && pt.hp > 0) {
            pt.armorBreakTurns = Math.max(pt.armorBreakTurns, 2);
          }
          if (activeEffect === 'silence' && pt.hp > 0 && (tIdx === 0 || Math.random() < 0.45)) {
            pt.silenceTurns = Math.max(pt.silenceTurns, 1);
            addPopup('player', pt.slotIndex, '🔇 CÂM LẶNG!', '#cbd5e1');
          }

          addPopup(
            'player',
            pt.slotIndex,
            dmg > 0
              ? `${elAdv.mult > 1 ? '🔥 ' : ''}-${dmg}`
              : '🛡️ CHẶN!',
            dmg > 0 ? '#fb7185' : '#38bdf8'
          );

          if (pt.kit.passiveType === 'thorns' && foe.hp > 0) {
            const reflect = Math.max(8, Math.round(dmgBeforeShield * 0.25));
            foe.hp = Math.max(0, foe.hp - reflect);
            addPopup('enemy', foe.slotIndex, `❄️ Phản -${reflect}`, '#67e8f9');
          }

          if (pt.hp > 0 && pt.counterTurns > 0 && foe.hp > 0) {
            const cDmg = Math.max(14, Math.round(pt.atk * 0.55 - foe.def * 0.25));
            if (foe.hp - cDmg <= 0 && foe.kit.passiveType === 'undying' && !foe.usedUndying) {
              foe.usedUndying = true;
              foe.hp = Math.max(1, Math.round(foe.maxHp * 0.18));
              addPopup('enemy', foe.slotIndex, '🔥 NIẾT BÀN BẤT TỬ!', '#f97316');
            } else {
              foe.hp = Math.max(0, foe.hp - cDmg);
            }
            pt.rage = Math.min(pt.maxRage, pt.rage + 10);
            addPopup('enemy', foe.slotIndex, `↩️ PHẢN KÍCH -${cDmg}!`, '#fde047');
          }
        });

        // Nội tại Class phe địch: Phá Quân (Đấu Sĩ) hút 10% HP; Linh Y (Hỗ Trợ) hồi HP đồng đội yếu nhất
        if (foe.combatClass === 'bruiser' && totalDealtByFoe > 0 && foe.hp > 0 && activeEffect !== 'lifesteal') {
          const bHeal = Math.max(8, Math.round(totalDealtByFoe * 0.1));
          foe.hp = Math.min(foe.maxHp, foe.hp + bHeal);
          addPopup('enemy', foe.slotIndex, `🩸 +${bHeal}`, '#f43f5e');
        }
        if (foe.combatClass === 'support' && foe.hp > 0) {
          const lowestEnemy = curEnemies
            .filter((e) => e.hp > 0)
            .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          if (lowestEnemy) {
            const pct = useUlt || useSkill ? 0.06 : 0.05;
            const sHeal = Math.max(10, Math.round(lowestEnemy.maxHp * pct));
            lowestEnemy.hp = Math.min(lowestEnemy.maxHp, lowestEnemy.hp + sHeal);
            addPopup('enemy', lowestEnemy.slotIndex, `✨ +${sHeal}`, '#4ade80');
          }
        }

        // Hiệu ứng đặc biệt của kỹ năng phe địch (Hồi máu, Hút máu, Khiên, Thế Thủ, Buff, Thanh Tẩy, Hồi Sinh)
        if (activeEffect === 'lifesteal' && totalDealtByFoe > 0 && foe.hp > 0) {
          const heal = Math.max(14, Math.round(totalDealtByFoe * 0.3));
          foe.hp = Math.min(foe.maxHp, foe.hp + heal);
          addPopup('enemy', foe.slotIndex, `🩸 +${heal}`, '#f43f5e');
        } else if (activeEffect === 'shield_strike' && foe.hp > 0) {
          const sh = Math.round(foe.maxHp * 0.18);
          foe.shield += sh;
          addPopup('enemy', foe.slotIndex, `🛡️ +${sh}`, '#38bdf8');
        } else if (activeEffect === 'counter_stance' && foe.hp > 0) {
          const sh = Math.round(foe.maxHp * 0.18);
          foe.counterTurns = Math.max(foe.counterTurns, 2);
          foe.shield += sh;
          addPopup('enemy', foe.slotIndex, `↩️ PHẢN KÍCH +${sh}`, '#38bdf8');
        } else if ((activeEffect === 'taunt_fortify' || activeEffect === 'fortify_stance') && foe.hp > 0) {
          const sh = Math.round(foe.maxHp * 0.2);
          foe.fortifyTurns = Math.max(foe.fortifyTurns, 2);
          foe.shield += sh;
          addPopup('enemy', foe.slotIndex, `🏰 THẾ THỦ +${sh}`, '#38bdf8');
        } else if (activeEffect === 'buff_team_atk') {
          curEnemies.filter((a) => a.hp > 0).forEach((ally) => {
            ally.atkBuffTurns = Math.max(ally.atkBuffTurns, 2);
            addPopup('enemy', ally.slotIndex, '⚔️ +ATK!', '#fbbf24');
          });
        } else if (activeEffect === 'buff_team_def') {
          curEnemies.filter((a) => a.hp > 0).forEach((ally) => {
            ally.defBuffTurns = Math.max(ally.defBuffTurns, 2);
            const sh = Math.round(ally.maxHp * 0.12);
            ally.shield += sh;
            addPopup('enemy', ally.slotIndex, `🛡️ +DEF`, '#38bdf8');
          });
        } else if (activeEffect === 'buff_team_pierce') {
          curEnemies.filter((a) => a.hp > 0).forEach((ally) => {
            ally.pierceBuffTurns = Math.max(ally.pierceBuffTurns, 2);
            addPopup('enemy', ally.slotIndex, '🎯 +XUYÊN!', '#c084fc');
          });
        } else if (activeEffect === 'cleanse_rage') {
          curEnemies.filter((a) => a.hp > 0).forEach((ally) => {
            ally.poisonTurns = 0;
            ally.frozenTurns = 0;
            ally.stunTurns = 0;
            ally.armorBreakTurns = 0;
            ally.silenceTurns = 0;
            const heal = Math.round(ally.maxHp * 0.14);
            ally.hp = Math.min(ally.maxHp, ally.hp + heal);
            ally.rage = Math.min(ally.maxRage, ally.rage + 20);
            addPopup('enemy', ally.slotIndex, `✨ THANH TẨY`, '#4ade80');
          });
        } else if (activeEffect === 'team_heal' || activeEffect === 'revive_heal') {
          curEnemies.forEach((ally) => {
            if (ally.hp > 0) {
              const heal = Math.round(ally.maxHp * 0.16);
              ally.hp = Math.min(ally.maxHp, ally.hp + heal);
              addPopup('enemy', ally.slotIndex, `💚 +${heal}`, '#4ade80');
            }
          });
          if (activeEffect === 'revive_heal') {
            const fallenEnemy = curEnemies.find((a) => a.hp <= 0);
            if (fallenEnemy) {
              fallenEnemy.hp = Math.max(1, Math.round(fallenEnemy.maxHp * 0.35));
              fallenEnemy.rage = 25;
              addPopup('enemy', fallenEnemy.slotIndex, '🌟 HỒI SINH!', '#fde047');
            }
          }
        }

        setHitIds(hitList);
        setPlayerTeam([...curPlayers]);
        setEnemyTeam([...curEnemies]);
        setBattleLog(
          `🔥 ${foe.name} nhắm vào [${smartTarget.name}] tung [${
            useUlt ? foe.kit.ultName : useSkill ? foe.kit.skillName : foe.kit.basicName
          }]!`
        );

        await new Promise((r) => setTimeout(r, 820));
        if (cancelled) return;
        setAttackingIds([]);
        setHitIds([]);
        await new Promise((r) => setTimeout(r, 240));
      }

      if (cancelled) return;

      if (curEnemies.every((e) => e.hp <= 0)) {
        setPhase('won');
        sfx.playVictory();
        confetti({ particleCount: 150, spread: 95, origin: { y: 0.5 } });
        setBattleLog(`🏆 Đòn phản thương đã hạ gục ${boss.bossName}!`);
        setIsAnimating(false);
        setTimeout(onVictory, 1000);
        return;
      }

      if (curPlayers.every((p) => p.hp <= 0)) {
        setPhase('lost');
        sfx.playDefeat();
        setBattleLog(`💀 Toàn đội đã bại trận trước ${boss.bossName}!`);
        setIsAnimating(false);
        setTimeout(onDefeat, 1150);
        return;
      }

      const maPenalty = getMaTinhPenalty(profile.story?.ma_tinh || 0);
      curPlayers.forEach((p) => {
        if (p.hp > 0 && p.kit.passiveType === 'regen' && p.hp < p.maxHp) {
          const heal = Math.max(10, Math.round(p.maxHp * 0.08));
          p.hp = Math.min(p.maxHp, p.hp + heal);
          addPopup('player', p.slotIndex, `🌿 +${heal}`, '#4ade80');
        }
        // Hình phạt Ma Tính cao: Ma Khí Phản Phệ đốt sinh lực mỗi lượt!
        if (p.hp > 1 && maPenalty.turnDrainPct > 0) {
          const drain = Math.max(6, Math.round(p.maxHp * maPenalty.turnDrainPct));
          p.hp = Math.max(1, p.hp - drain);
          addPopup('player', p.slotIndex, `💀 Phản Phệ -${drain}`, '#f43f5e');
        }
        // Giảm thời gian hiệu lực các buff theo vòng
        if (p.tauntTurns > 0) {
          p.tauntTurns -= 1;
          if (p.tauntTurns === 0) p.tauntHitsLeft = 0;
        }
        if (p.fortifyTurns > 0) p.fortifyTurns -= 1;
        if (p.atkBuffTurns > 0) p.atkBuffTurns -= 1;
        if (p.defBuffTurns > 0) p.defBuffTurns -= 1;
        if (p.pierceBuffTurns > 0) p.pierceBuffTurns -= 1;
        if (p.counterTurns > 0) p.counterTurns -= 1;
      });
      curEnemies.forEach((e) => {
        if (e.fortifyTurns > 0) e.fortifyTurns -= 1;
        if (e.atkBuffTurns > 0) e.atkBuffTurns -= 1;
        if (e.defBuffTurns > 0) e.defBuffTurns -= 1;
        if (e.pierceBuffTurns > 0) e.pierceBuffTurns -= 1;
        if (e.counterTurns > 0) e.counterTurns -= 1;
      });
      setEnemyTeam([...curEnemies]);
      setPlayerTeam([...curPlayers]);

      setTurnNumber((t) => t + 1);
      setTurnSide('player');
      advanceToNextPlayerOrEnemy([], curPlayers);
    };

    runEnemyTurns();
    return () => {
      cancelled = true;
    };
  }, [turnSide, phase, turnNumber]);

  // Auto-Battle
  useEffect(() => {
    if (!autoBattle || turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor) {
      return;
    }
    const timer = setTimeout(() => {
      if (teamCombo && comboGauge >= COMBO_MAX_GAUGE) executeTeamCombo();
      else if (currentActor.rage >= currentActor.maxRage) executePlayerSkill('ult');
      else if (currentActor.hp < currentActor.maxHp * 0.35 && currentActor.shield === 0)
        executePlayerSkill('guard');
      else if (currentActor.rage >= currentActor.skillRageCost) executePlayerSkill('skill');
      else executePlayerSkill('basic');
    }, 880);
    return () => clearTimeout(timer);
  }, [autoBattle, turnSide, isAnimating, phase, currentActor, actedPlayerIds, comboGauge]);

  // Chọn bản đồ World Art Tu Tiên theo Ải / Lôi Đài
  const arenaMap = (() => {
    if (arenaBadge?.includes('LÔI ĐÀI')) {
      return { src: '/assets/arena-thanh-van.jpg', label: '☁️ Thanh Vân Đỉnh • Tiên Giới Lôi Đài' };
    }
    const mod = (boss.stageNumber || 1) % 3;
    if (mod === 2) {
      return { src: '/assets/arena-hac-phong.jpg', label: '🔮 Cửu U Cổ Điện • Bí Cảnh Luyện Cổ' };
    }
    if (mod === 0) {
      return { src: '/assets/arena-thien-loi.jpg', label: '⚡ Vạn Kiếm Trũng • Thiên Lôi Cấm Địa' };
    }
    return { src: '/assets/arena-thanh-van.jpg', label: '☁️ Thanh Vân Đỉnh • Tiên Giới Lôi Đài' };
  })();

  const renderIsoUnit = (unit: BattleUnit, side: 'player' | 'enemy') => {
    const pos = side === 'player' ? PLAYER_ISO_POS[unit.slotIndex] : ENEMY_ISO_POS[unit.slotIndex];
    if (!pos) return null;

    const isDead = unit.hp <= 0;
    const isAttacking = attackingIds.includes(unit.id);
    const isHit = hitIds.includes(unit.id);
    const isSelectedActor =
      side === 'player' && currentActor?.id === unit.id && turnSide === 'player' && !isDead;
    const isActed = side === 'player' && actedPlayerIds.includes(unit.id);
    const isSelectedTarget = side === 'enemy' && selectedTargetId === unit.id && !isDead;
    const slotPopups = popups.filter((p) => p.side === side && p.slotIndex === unit.slotIndex);

    const dashOverride = dashTargetMap[unit.id];
    const renderLeft = dashOverride ? dashOverride.left : pos.left;
    const renderTop = dashOverride ? dashOverride.top : pos.top;

    return (
      <React.Fragment key={unit.id}>
        {/* Tàn Ảnh (Afterimage Trail) khi lao vút tấn công! */}
        {dashOverride && !isDead && (
          <div
            style={{
              left: `${(pos.left + renderLeft) / 2}%`,
              top: `${(pos.top + renderTop) / 2}%`,
              transform: 'translate(-50%, -55%) scale(1.04)',
            }}
            className="absolute pointer-events-none z-15 opacity-35 blur-[1px] transition-all duration-200"
          >
            <AnimatedUnitSprite
              name={unit.name}
              artSrc={unit.artSrc}
              artFilter={unit.artFilter}
              element={unit.element}
              size="md"
              isBoss={unit.isBoss}
              state="attack"
            />
          </div>
        )}

      <div
        onClick={() => {
          if (side === 'enemy' && !isDead) setSelectedTargetId(unit.id);
          if (side === 'player' && !isDead && !isActed && turnSide === 'player' && !isAnimating) {
            const idx = playerTeam.findIndex((p) => p.id === unit.id);
            if (idx >= 0) setActivePlayerIdx(idx);
          }
        }}
        style={{
          left: `${renderLeft}%`,
          top: `${renderTop}%`,
          transform: `translate(-50%, -55%) ${
            isAttacking ? 'scale(1.16)' : ''
          }`,
          transitionTimingFunction: dashOverride ? 'cubic-bezier(0.16, 1, 0.3, 1)' : 'ease-out',
        }}
        className={`absolute transition-all duration-300 flex flex-col items-center select-none ${
          isDead ? 'pointer-events-none z-10' : 'cursor-pointer z-20'
        } ${isSelectedActor || isSelectedTarget || isAttacking ? 'z-30' : ''}`}
      >
        {/* Floating popups */}
        {slotPopups.map((pop) => (
          <div
            key={pop.id}
            className="absolute -top-9 left-1/2 -translate-x-1/2 z-40 font-black text-base whitespace-nowrap drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] animate-bounce pointer-events-none"
            style={{ color: pop.color }}
          >
            {pop.text}
          </div>
        ))}

        {isSelectedTarget && (
          <div className="mb-1 flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black shadow animate-bounce">
            <Crosshair className="w-3 h-3" /> MỤC TIÊU
          </div>
        )}
        {isSelectedActor && (
          <div className="mb-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shadow">
            ★ TỚI LƯỢT ({PLAYER_ISO_POS[unit.slotIndex]?.role})
          </div>
        )}

        {/* Animated 2.5D Creature Sprite */}
        <div className={isActed && !isDead ? 'opacity-65' : ''}>
          <AnimatedUnitSprite
            name={unit.name}
            artSrc={unit.artSrc}
            artFilter={unit.artFilter}
            element={unit.element}
            size="md"
            isBoss={unit.isBoss}
            state={isDead ? 'dead' : isHit ? 'hit' : isAttacking ? 'attack' : 'idle'}
            hasShield={unit.shield > 0}
            isFrozen={unit.frozenTurns > 0}
            isStunned={unit.stunTurns > 0}
          />
        </div>

        {/* Isometric Ground Shadow & Compact Nameplate */}
        <div className="w-20 h-3 rounded-full bg-black/70 blur-xs -mt-1" />
        <div className="mt-1 w-32 text-center bg-[#060d14]/90 border border-amber-500/35 rounded-lg px-2 py-1 backdrop-blur-md shadow-xl">
          <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold text-white">
            <span className="truncate">{unit.name}</span>
            <span className="text-[9px] shrink-0 flex items-center gap-0.5">
              <span title={`${COMBAT_CLASS_META[unit.combatClass].name} (${COMBAT_CLASS_META[unit.combatClass].roleLabel})`}>
                {COMBAT_CLASS_META[unit.combatClass].icon}
              </span>
              <span>{FIVE_ELEMENT_META[unit.element].icon}</span>
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden mt-1">
            <div
              className={`h-full transition-all duration-300 ${
                side === 'player'
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                  : 'bg-gradient-to-r from-red-600 to-rose-400'
              }`}
              style={{ width: `${Math.max(0, (unit.hp / unit.maxHp) * 100)}%` }}
            />
          </div>
          <div className="w-full h-1 rounded-full bg-slate-900 overflow-hidden mt-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
              style={{ width: `${Math.min(100, (unit.rage / unit.maxRage) * 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[9px] font-mono text-slate-300 mt-0.5">
            <span>
              {unit.hp}/{unit.maxHp}
            </span>
            <span className="flex items-center gap-1 flex-wrap">
              {unit.tauntTurns > 0 && unit.tauntHitsLeft > 0 && (
                <span title={`Khiêu khích hút ${unit.tauntHitsLeft} đòn còn lại`} className="text-amber-300">
                  🎯{unit.tauntHitsLeft}
                </span>
              )}
              {unit.fortifyTurns > 0 && <span title="Thế Thủ (+35% DEF, -35% ST)" className="text-sky-300">🏰</span>}
              {unit.atkBuffTurns > 0 && <span title="Buff +30% ATK & Xuyên" className="text-amber-200">⚔️</span>}
              {unit.defBuffTurns > 0 && <span title="Buff +35% DEF & -25% ST" className="text-cyan-300">🛡️</span>}
              {unit.pierceBuffTurns > 0 && <span title="Buff +45% Xuyên & Bạo" className="text-purple-300">💥</span>}
              {unit.counterTurns > 0 && <span title="Thế Phản Kích" className="text-yellow-300">↩️{unit.counterTurns}</span>}
              {unit.kit.passiveType === 'undying' && !unit.usedUndying && (
                <span title="Nội tại Bất Tử (chưa kích hoạt)" className="text-orange-400">🔥</span>
              )}
              {unit.silenceTurns > 0 && <span title="Bị Câm Lặng (Bỏ lượt)">🔇</span>}
              {unit.armorBreakTurns > 0 && <span title="Phá Giáp">💔</span>}
              {unit.poisonTurns > 0 && <span title="Độc/Thiêu đốt">☠️{unit.poisonTurns}</span>}
              <span className="text-amber-300">⚡{unit.rage}/{unit.maxRage}</span>
            </span>
          </div>
        </div>
      </div>
      </React.Fragment>
    );
  };

  const vfxStyle = activeVfx ? getThemeColors(activeVfx.theme) : null;

  return createPortal(
    /* FULL-WINDOW IMMERSIVE ISOMETRIC ARENA (Portal trực tiếp lên document.body để thoát khỏi modal!) */
    <div
      className={`fixed inset-0 z-[100] w-screen h-screen flex flex-col overflow-hidden bg-[#050b14] text-slate-100 select-none ${
        arenaShake ? 'animate-arena-shake' : ''
      }`}
    >
      {/* IMPACT FRAME THỦY MẶC (Đen-trắng tương phản cao trong 90-130ms!) */}
      {impactFlash && (
        <div className="fixed inset-0 z-[70] pointer-events-none bg-white mix-blend-difference animate-impact-ink" />
      )}

      {/* Top HUD Bar */}
      <div className="px-5 py-3 bg-gradient-to-r from-[#0b1320] via-[#131120] to-[#0b1320] border-b border-amber-500/30 flex flex-wrap items-center justify-between gap-3 shrink-0 z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="px-3 py-1.5 rounded-xl bg-black/60 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Rút Lui
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-rose-600/30 border border-rose-400/50 text-rose-200 font-black">
                {arenaBadge || `ẢI ${boss.stageNumber}`} • LƯỢT {turnNumber}
              </span>
              <span className="text-xs font-extrabold text-amber-200">
                {turnSide === 'player' ? '⚡ Lượt Đội Hình Của Bạn' : '🔥 Lượt Phe Đối Thủ'}
              </span>
              <span className="hidden md:inline text-[10px] text-slate-400">
                (⚔️Kim ➔ 🌿Mộc ➔ 🪨Thổ ➔ ❄️Thủy ➔ 🔥Hỏa ➔ ⚔️Kim)
              </span>
            </div>
            <p className="text-xs text-amber-100/85 mt-0.5">{battleLog}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted(sfx.toggleMute())}
            className="p-2 rounded-xl border border-slate-700 bg-black/60 hover:bg-slate-800 text-amber-300 transition"
            title={muted ? 'Bật âm thanh SFX' : 'Tắt âm thanh SFX'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleToggleAutoBattle}
            title="Mỗi ngày miễn phí 5 lần AI Tự Đánh; hoàn thành 25p Pomodoro được tặng +2 lần!"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
              autoBattle
                ? 'bg-emerald-950/85 border-emerald-400 text-emerald-200'
                : remainingAutoCharges <= 0 && !autoPaidThisMatch
                ? 'bg-rose-950/50 border-rose-500/45 text-rose-200'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/50'
            }`}
          >
            {autoBattle ? <Bot className="w-4 h-4" /> : <Hand className="w-4 h-4" />}
            {autoBattle
              ? 'Tự Đánh: BẬT'
              : autoPaidThisMatch
              ? 'Đánh Tay (Đã Mở AI)'
              : remainingAutoCharges > 0
              ? `Đánh Tay • 🤖 AI (${remainingAutoCharges})`
              : 'Hết AI (0) • Học 25p +2'}
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* FULL-SCREEN XIANXIA WORLD ART TOP-DOWN 3/4 BATTLEFIELD            */}
      {/* ================================================================= */}
      <div className="relative flex-1 min-h-0 overflow-hidden bg-[#050b14]">
        {/* Bản đồ World Art Tu Tiên sắc nét toàn màn hình */}
        <img
          src={arenaMap.src}
          alt={arenaMap.label}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />
        {/* Vignette nhẹ tạo chiều sâu điện ảnh & làm nổi bật nhân vật */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/50 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_48%,_rgba(3,7,14,0.58)_100%)] pointer-events-none" />

        {/* Nhãn địa danh Tu Tiên & Liên Kết Hộ Mệnh Linh Thú đang kích hoạt */}
        <div className="absolute top-3 left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-none">
          <div className="px-3 py-1 rounded-full bg-black/55 border border-amber-400/35 backdrop-blur-md text-[11px] font-bold text-amber-200 shadow-lg">
            {arenaMap.label}
          </div>
          {isNguThu &&
            resolvePetGuardianBonds(
              activeAssistPet
                ? [...playerTeam.map((u) => u.name), activeAssistPet.name || activeAssistPet.species]
                : playerTeam.map((u) => u.name)
            ).map((b) => (
              <div
                key={b.id}
                className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-400/50 backdrop-blur-md text-[10px] font-extrabold text-emerald-200 shadow-lg"
              >
                {b.icon} {b.name} ({b.statSummary})
              </div>
            ))}
          {((isNguThu && activeAssistPet) || (!isNguThu && activeAssistGu)) && (
            <div className="px-2.5 py-1 rounded-full bg-rose-950/85 border border-rose-400/60 backdrop-blur-md text-[10px] font-extrabold text-rose-100 shadow-lg flex items-center gap-1.5">
              <span>
                ✨ Phụ Trợ:{' '}
                {isNguThu ? activeAssistPet?.name || activeAssistPet?.species : activeAssistGu?.name}
              </span>
              <span className="text-amber-300">
                {isNguThu
                  ? getAssistPetAura(activeAssistPet)?.summary || 'Aura Đội'
                  : 'Cộng Hưởng Sát Chiêu'}
              </span>
            </div>
          )}
          {enemyAssist && (
            <div className="px-2.5 py-1 rounded-full bg-amber-950/85 border border-amber-400/55 backdrop-blur-md text-[10px] font-extrabold text-amber-100 shadow-lg flex items-center gap-1.5">
              <span>🛡️ Phụ Trận Địch: {enemyAssist.name}</span>
              <span className="text-cyan-300 hidden sm:inline">({enemyAssist.effectLabel})</span>
            </div>
          )}
          {(() => {
            const mp = getMaTinhPenalty(profile.story?.ma_tinh || 0);
            if (mp.level === 0) return null;
            return (
              <div className="px-2.5 py-1 rounded-full bg-rose-950/85 border border-rose-500/70 backdrop-blur-md text-[10px] font-black text-rose-200 shadow-lg animate-pulse">
                {mp.badge} • -{Math.round((1 - mp.defMult) * 100)}% DEF • -{Math.round(mp.turnDrainPct * 100)}% HP/lượt
              </div>
            );
          })()}
        </div>

        {/* BattleVfxCanvas 60fps — Hiệu ứng 2D độc quyền cho Tấn công / Ulti / Sát chiêu SSR (không dùng đường line cứng) */}
        <BattleVfxCanvas events={vfxEvents} />

        {/* Đội hình Đối thủ (Phía Trên-Phải) */}
        {enemyTeam.map((foe) => renderIsoUnit(foe, 'enemy'))}

        {/* Đội hình Người chơi (Phía Dưới-Trái — tối đa 4 đơn vị) */}
        {playerTeam.map((ally) => renderIsoUnit(ally, 'player'))}

        {/* Cắt cảnh Đại Chiêu / Sát Chiêu Hợp Kích */}
        {activeVfx && vfxStyle && (
          <div
            className={`absolute inset-0 z-40 pointer-events-none flex flex-col items-center justify-center bg-gradient-to-r ${vfxStyle.bg} backdrop-blur-[2px]`}
          >
            <div
              className={`relative z-10 px-8 py-5 rounded-3xl bg-black/85 border-2 ${vfxStyle.border} shadow-2xl flex flex-col items-center text-center max-w-xl`}
              style={{ boxShadow: `0 0 55px ${vfxStyle.glow}` }}
            >
              <div className="flex items-center justify-center -space-x-3 mb-2.5">
                {activeVfx.portraits.map((p, idx) => (
                  <div
                    key={idx}
                    className={`w-16 h-16 rounded-full overflow-hidden border-2 ${vfxStyle.border} bg-black shadow-lg`}
                  >
                    <img
                      src={p.src}
                      alt={p.name}
                      className="w-full h-full object-cover"
                      style={{ filter: p.filter }}
                    />
                  </div>
                ))}
              </div>
              <span className="text-xs uppercase tracking-[0.25em] font-extrabold text-amber-300">
                {activeVfx.subtitle}
              </span>
              <span className={`text-2xl sm:text-3xl font-black tracking-wide mt-1 ${vfxStyle.text}`}>
                {activeVfx.kind === 'combo' ? '🔥 ' : '⚡ '}
                {activeVfx.title.toUpperCase()}
              </span>
            </div>
          </div>
        )}

        {/* Overlay Thắng / Thua */}
        {phase === 'won' && (
          <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center text-center">
            <span className="text-3xl sm:text-4xl font-black text-amber-300 drop-shadow-lg">
              {victoryTitle || `🏆 PHÁ ẢI ${boss.stageNumber} THÀNH CÔNG!`}
            </span>
            <span className="text-sm text-emerald-300 mt-2">
              {victorySubtitle || 'Đang mở khóa Quyển Trục Cốt Truyện...'}
            </span>
          </div>
        )}
        {phase === 'lost' && (
          <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-center px-4">
            <span className="text-3xl font-black text-rose-400">
              💀 ĐỘI HÌNH BẠI TRẬN TRƯỚC {boss.bossName.toUpperCase()}
            </span>
            <span className="text-sm text-slate-300 mt-2">
              Hãy Bế Quan Pomodoro, sắp xếp lại đội hình khắc hệ hoặc Tẩy Tủy để mạnh hơn!
            </span>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* BẢNG ĐIỀU KHIỂN CHIẾN THUẬT DƯỚI ĐÁY                              */}
      {/* ================================================================= */}
      <div className="px-5 py-3.5 bg-[#060e18] border-t border-amber-500/30 space-y-2.5 shrink-0 z-30">
        {teamCombo && (
          <div className="rounded-xl bg-gradient-to-r from-rose-950/60 via-amber-950/45 to-purple-950/60 border border-amber-400/45 px-3.5 py-2 space-y-1.5">
            {teamCombos.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 pb-1 border-b border-amber-500/20">
                <span className="text-[10px] font-bold text-amber-300/90">
                  Chọn Sát Chiêu ({teamCombos.length} chiêu khả dụng):
                </span>
                {teamCombos.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedComboIdx(idx)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition ${
                      (selectedComboIdx === idx || (selectedComboIdx >= teamCombos.length && idx === 0))
                        ? 'border-amber-300 bg-amber-500/30 text-amber-100'
                        : 'border-slate-700 bg-black/50 text-slate-400 hover:text-amber-200'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-200">
                  <Flame className="w-4 h-4 text-orange-400 shrink-0" />
                  <span className="truncate">
                    {isNguThu ? 'Trận Pháp Hợp Kích' : 'Sát Chiêu Hợp Kích'}: {teamCombo.name}
                  </span>
                </div>
                <p className="text-[10px] text-amber-100/80 mt-0.5">{teamCombo.desc}</p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div className="w-28">
                  <div className="flex justify-between text-[9px] font-mono text-amber-300 mb-0.5">
                    <span>Hợp Kích</span>
                    <span>
                      {comboGauge}/{COMBO_MAX_GAUGE}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black border border-amber-500/40 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-200 transition-all duration-300"
                      style={{ width: `${Math.min(100, (comboGauge / COMBO_MAX_GAUGE) * 100)}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={comboGauge < COMBO_MAX_GAUGE || turnSide !== 'player' || isAnimating || phase !== 'fighting'}
                  onClick={executeTeamCombo}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition flex items-center gap-1 ${
                    comboGauge >= COMBO_MAX_GAUGE
                      ? 'bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-300 text-slate-950 shadow-lg shadow-amber-500/40 animate-pulse cursor-pointer'
                      : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  THI TRIỂN
                </button>
              </div>
            </div>
          </div>
        )}

        {currentActor && (
          <div className="rounded-xl bg-amber-950/25 border border-amber-500/30 px-3.5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2">
              <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="font-extrabold text-amber-200">
                Nội Tại [{currentActor.kit.passiveName}]:
              </span>
              <span className="text-amber-100/85">{currentActor.kit.passiveDesc}</span>
            </div>
            <span className="font-mono text-[10px] text-cyan-300 flex items-center gap-1.5 flex-wrap">
              <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${COMBAT_CLASS_META[currentActor.combatClass].badgeClass}`}>
                {COMBAT_CLASS_META[currentActor.combatClass].icon} {COMBAT_CLASS_META[currentActor.combatClass].name} ({COMBAT_CLASS_META[currentActor.combatClass].roleLabel})
              </span>
              <span>
                {FIVE_ELEMENT_META[currentActor.element].icon} Hệ {FIVE_ELEMENT_META[currentActor.element].label} • {currentActor.name} • ATK {currentActor.atk} • DEF {currentActor.def}
              </span>
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            disabled={turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor}
            onClick={() => executePlayerSkill('basic')}
            className="p-2.5 rounded-xl border border-cyan-500/50 bg-cyan-950/55 hover:bg-cyan-900/70 disabled:opacity-40 text-left transition"
          >
            <div className="text-xs font-extrabold text-cyan-200 flex items-center gap-1.5">
              <Swords className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{currentActor?.kit.basicName || 'Công Kích'}</span>
            </div>
            <div className="text-[10px] text-cyan-200/80 mt-1 leading-snug">
              {currentActor?.kit.basicDesc || '100% ATK • +35 Nộ'}
            </div>
          </button>

          <button
            type="button"
            disabled={
              turnSide !== 'player' ||
              isAnimating ||
              phase !== 'fighting' ||
              !currentActor ||
              currentActor.rage < currentActor.skillRageCost
            }
            onClick={() => executePlayerSkill('skill')}
            className="p-2.5 rounded-xl border border-purple-500/50 bg-purple-950/55 hover:bg-purple-900/70 disabled:opacity-40 text-left transition"
          >
            <div className="text-xs font-extrabold text-purple-200 flex items-center justify-between gap-1">
              <span className="flex items-center gap-1.5 truncate">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {currentActor?.kit.skillName || 'Tuyệt Kỹ'}
              </span>
              <span className="text-[9px] font-mono text-purple-300 shrink-0">
                {currentActor?.skillRageCost ?? 50} Nộ
              </span>
            </div>
            <div className="text-[10px] text-purple-200/80 mt-1 leading-snug">
              {currentActor?.kit.skillDesc || '155% ATK'}
            </div>
          </button>

          <button
            type="button"
            disabled={turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor}
            onClick={() => executePlayerSkill('guard')}
            className="p-2.5 rounded-xl border border-emerald-500/50 bg-emerald-950/55 hover:bg-emerald-900/70 disabled:opacity-40 text-left transition"
          >
            <div className="text-xs font-extrabold text-emerald-200 flex items-center justify-between gap-1">
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 shrink-0" /> Hộ Thuẫn
              </span>
              <span className="text-[9px] font-mono text-emerald-300">+30 Nộ</span>
            </div>
            <div className="text-[10px] text-emerald-200/80 mt-1 leading-snug">
              Tạo khiên 28% HP & hồi 14% HP bản thân
            </div>
          </button>

          <button
            type="button"
            disabled={
              turnSide !== 'player' ||
              isAnimating ||
              phase !== 'fighting' ||
              !currentActor ||
              currentActor.rage < currentActor.maxRage
            }
            onClick={() => executePlayerSkill('ult')}
            className={`p-2.5 rounded-xl border text-left transition ${
              currentActor && currentActor.rage >= currentActor.maxRage
                ? 'border-amber-300 bg-gradient-to-r from-amber-600/40 to-rose-600/40 shadow-lg shadow-amber-500/25 animate-pulse'
                : 'border-amber-400/60 bg-gradient-to-r from-amber-950/80 to-rose-950/80'
            } hover:brightness-115 disabled:opacity-40`}
          >
            <div className="text-xs font-extrabold text-amber-200 flex items-center justify-between gap-1">
              <span className="flex items-center gap-1.5 truncate">
                <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                {currentActor?.kit.ultName || 'Đại Chiêu'}
              </span>
              <span className="text-[9px] font-mono text-amber-300 shrink-0">
                {currentActor?.maxRage ?? 100} Nộ
              </span>
            </div>
            <div className="text-[10px] text-amber-200/85 mt-1 leading-snug">
              {currentActor?.kit.ultDesc || '215% AoE Toàn Sân'}
            </div>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
