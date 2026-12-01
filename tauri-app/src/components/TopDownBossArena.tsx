import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PlayerProfile, Faction } from '../types';
import { StoryBoss, getMaTinhPenalty } from '../data/storyEngine';
import {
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
  arenaBadge?: string;
  victoryTitle?: string;
  victorySubtitle?: string;
  onVictory: (stats?: BattleVictoryStats) => void;
  onDefeat: () => void;
  onExit: () => void;
}

interface BattleUnit {
  id: string;
  slotIndex: number; // 0: Tiền Phong, 1: Trung Quân, 2: Hậu Vệ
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
  poisonTurns: number;
  frozenTurns: number;
  stunTurns: number;
  armorBreakTurns: number;
  isBoss?: boolean;
  kit: UnitSkillKit;
  vfxTheme: VfxTheme;
  element: FiveElement;
}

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

// Tọa độ phần trăm trên sân đấu World Art Top-Down 3/4 (trái cho đội ta, phải cho đội địch — căn giữa thoáng, không khuất mép)
const PLAYER_ISO_POS: Array<{ left: number; top: number; role: string; bonus: string }> = [
  { left: 32, top: 62, role: 'Tiền Phong', bonus: '+15% DEF' },
  { left: 21, top: 48, role: 'Trung Quân', bonus: '+10% ATK' },
  { left: 21, top: 73, role: 'Hậu Vệ', bonus: '+15% Crit' },
];

const ENEMY_ISO_POS: Array<{ left: number; top: number }> = [
  { left: 68, top: 58 },
  { left: 79, top: 44 },
  { left: 79, top: 70 },
];

function buildPlayerTeam(profile: PlayerProfile): BattleUnit[] {
  const isNguThu = profile.faction === 'NguThu';
  const streakBonus = profile.current_streak_days * 8;
  const tuViAtkBonus = Math.floor(profile.tu_vi_exp / 45);

  const maPenalty = getMaTinhPenalty(profile.story?.ma_tinh || 0);
  const applySlotBonus = (slotIdx: number, atk: number, def: number) => ({
    atk: Math.round((slotIdx === 1 ? atk * 1.1 : atk) * maPenalty.atkMult),
    def: Math.round((slotIdx === 0 ? def * 1.15 : def) * maPenalty.defMult),
  });

  if (!isNguThu) {
    const gus = profile.active_gus.slice(0, 3);
    if (gus.length === 0) {
      const art = getGuArt('Nguyệt Quang Cổ');
      const kit = getUnitSkillKit('Nguyệt Quang Cổ', 'CoSu');
      const maxHp = 190 + streakBonus;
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
          shield: kit.passiveType === 'thorns' ? Math.round(maxHp * 0.2) : 0,
          atk: 34 + tuViAtkBonus,
          def: 14,
          rage: kit.passiveType === 'rage_boost' ? 50 : 30,
          poisonTurns: 0,
          frozenTurns: 0,
          stunTurns: 0,
          armorBreakTurns: 0,
          kit,
          vfxTheme: getUnitVfxTheme('Nguyệt Quang Cổ', 'CoSu'),
          element: getUnitFiveElement('Nguyệt Quang Cổ', 'CoSu'),
        },
      ];
    }
    return gus.map((g, idx) => {
      const art = getGuArt(g.name);
      const kit = getUnitSkillKit(g.name, 'CoSu', g.skill_name);
      const maxHp = Math.max(150, 110 + g.hp_bonus * 2 + streakBonus);
      const boosted = applySlotBonus(
        idx,
        Math.max(24, 18 + g.atk_bonus + tuViAtkBonus),
        Math.max(10, 6 + g.def_bonus)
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
        shield: kit.passiveType === 'thorns' ? Math.round(maxHp * 0.2) : 0,
        atk: boosted.atk,
        def: boosted.def,
        rage: kit.passiveType === 'rage_boost' ? 50 : 25,
        poisonTurns: 0,
        frozenTurns: 0,
        stunTurns: 0,
        armorBreakTurns: 0,
        kit,
        vfxTheme: getUnitVfxTheme(g.name, 'CoSu'),
        element: getUnitFiveElement(g.name, 'CoSu'),
      };
    });
  } else {
    const pets = profile.active_pets.slice(0, 3);
    if (pets.length === 0) {
      const art = getPetArt('Hỏa Hồ');
      const kit = getUnitSkillKit('Hỏa Hồ', 'NguThu');
      const maxHp = 200 + streakBonus;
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
          shield: kit.passiveType === 'thorns' ? Math.round(maxHp * 0.2) : 0,
          atk: 32 + tuViAtkBonus,
          def: 15,
          rage: kit.passiveType === 'rage_boost' ? 50 : 30,
          poisonTurns: 0,
          frozenTurns: 0,
          stunTurns: 0,
          armorBreakTurns: 0,
          kit,
          vfxTheme: getUnitVfxTheme('Hỏa Hồ', 'NguThu'),
          element: getUnitFiveElement('Hỏa Hồ', 'NguThu'),
        },
      ];
    }
    const petNames = pets.map((p) => p.name || p.species);
    const activeBonds = resolvePetGuardianBonds(petNames);

    return pets.map((p, idx) => {
      const displayName = p.name || p.species;
      const lowerName = displayName.toLowerCase();
      const art = getPetArt(p.name || p.species, p.evolution_stage);
      const baseKit = getUnitSkillKit(p.species || p.name, 'NguThu', p.skill_name);

      // Cộng dồn buff chỉ số cá nhân & cường hóa kỹ năng cá nhân từ Liên Kết Hộ Mệnh Linh Thú!
      let hpMult = 1;
      let atkMult = 1;
      let defMult = 1;
      let skillMultBonus = 0;
      let startShieldPct = baseKit.passiveType === 'thorns' ? 0.2 : 0;
      let startRage = baseKit.passiveType === 'rage_boost' ? 50 : 25;

      for (const bond of activeBonds) {
        if (bond.matchesUnit(lowerName)) {
          hpMult += bond.hpPct;
          atkMult += bond.atkPct;
          defMult += bond.defPct;
          skillMultBonus += bond.skillMultBonus;
          if (bond.startShieldPct) startShieldPct += bond.startShieldPct;
          if (bond.startRageBonus) startRage = Math.min(100, startRage + bond.startRageBonus);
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

      const maxHp = Math.round(Math.max(160, p.hp * 2 + streakBonus) * hpMult);
      const boosted = applySlotBonus(
        idx,
        Math.round(Math.max(24, p.atk + tuViAtkBonus) * atkMult),
        Math.round(Math.max(10, p.def) * defMult)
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
        rage: startRage,
        poisonTurns: 0,
        frozenTurns: 0,
        stunTurns: 0,
        armorBreakTurns: 0,
        kit,
        vfxTheme: getUnitVfxTheme(p.species || p.name, 'NguThu'),
        element: getUnitFiveElement(p.species || p.name, 'NguThu'),
      };
    });
  }
}

function buildEnemyTeam(boss: StoryBoss, customEnemies?: CustomEnemySpec[]): BattleUnit[] {
  if (customEnemies && customEnemies.length > 0) {
    return customEnemies.map((ce) => {
      const art = ce.faction === 'NguThu' ? getPetArt(ce.unitSpecies) : getGuArt(ce.unitSpecies);
      const kit = getUnitSkillKit(ce.unitSpecies, ce.faction, ce.skillName);
      return {
        id: `e-${ce.slotIndex}`,
        slotIndex: ce.slotIndex,
        name: ce.name,
        subtitle: ce.subtitle,
        artSrc: art.src,
        artFilter: art.filter,
        hp: ce.maxHp,
        maxHp: ce.maxHp,
        shield: 0,
        atk: ce.atk,
        def: ce.def,
        rage: ce.isBoss ? 25 : 10,
        poisonTurns: 0,
        frozenTurns: 0,
        stunTurns: 0,
        armorBreakTurns: 0,
        isBoss: ce.isBoss,
        kit: {
          ...kit,
          skillName: ce.skillName || kit.skillName,
          ultName: ce.ultName || kit.ultName,
        },
        vfxTheme: getUnitVfxTheme(ce.unitSpecies, ce.faction),
        element: getUnitFiveElement(ce.unitSpecies, ce.faction),
      };
    });
  }

  const bossArt = boss.faction === 'NguThu' ? getPetArt(boss.unitName) : getGuArt(boss.unitName);
  const bossKit = getUnitSkillKit(boss.unitName, boss.faction, boss.skillName);

  const stageScale = 1 + Math.min(1.2, (boss.stageNumber - 1) * 0.08);
  const bossHp = Math.round(boss.maxHp * 1.32 * stageScale);
  const bossAtk = Math.round(boss.atk * 1.24 * (1 + (boss.stageNumber - 1) * 0.05));
  const bossDef = Math.round(boss.def * 1.18);

  const mainBoss: BattleUnit = {
    id: 'e-1',
    slotIndex: 1,
    name: boss.bossName,
    subtitle: boss.bossRealm,
    artSrc: bossArt.src,
    artFilter: bossArt.filter,
    hp: bossHp,
    maxHp: bossHp,
    shield: bossKit.passiveType === 'thorns' ? Math.round(bossHp * 0.18) : 0,
    atk: bossAtk,
    def: bossDef,
    rage: 35,
    poisonTurns: 0,
    frozenTurns: 0,
    stunTurns: 0,
    armorBreakTurns: 0,
    isBoss: true,
    kit: { ...bossKit, skillName: boss.skillName, ultName: boss.ultimateName },
    vfxTheme: getUnitVfxTheme(boss.unitName, boss.faction),
    element: getUnitFiveElement(boss.unitName, boss.faction),
  };

  // Đội hình Cốt Truyện có COMBO thực thụ theo từng Ải (Tank Khiên + Chủ Lực + Hỗ Trợ/Sát Thủ)
  const STORY_SQUAD_PARTNERS: Array<{
    tankName: string;
    tankSpecies: string;
    tankFaction: 'NguThu' | 'CoSu';
    backName: string;
    backSpecies: string;
    backFaction: 'NguThu' | 'CoSu';
  }> = [
    {
      tankName: 'Bạch Cốt Thuẫn Cổ',
      tankSpecies: 'Bạch Cốt Thuẫn Cổ',
      tankFaction: 'CoSu',
      backName: 'Bích Độc Xà Cổ',
      backSpecies: 'Bích Độc Xà Cổ',
      backFaction: 'CoSu',
    },
    {
      tankName: 'Băng Phách Tiên Cốt Cổ',
      tankSpecies: 'Băng Phách Tiên Cốt Cổ',
      tankFaction: 'CoSu',
      backName: 'Nguyệt Mang Cổ',
      backSpecies: 'Nguyệt Mang Cổ',
      backFaction: 'CoSu',
    },
    {
      tankName: 'Băng Tinh Huyền Quy',
      tankSpecies: 'Huyền Quy',
      tankFaction: 'NguThu',
      backName: 'Cửu Vĩ Thiên Hồ',
      backSpecies: 'Thiên Hồ',
      backFaction: 'NguThu',
    },
    {
      tankName: 'Hỏa Kỳ Lân Thánh Thú',
      tankSpecies: 'Kỳ Lân',
      tankFaction: 'NguThu',
      backName: 'Chu Tước Thánh Điểu',
      backSpecies: 'Chu Tước',
      backFaction: 'NguThu',
    },
    {
      tankName: 'Vĩnh Hằng Luân Hồi Cổ',
      tankSpecies: 'Vĩnh Hằng Luân Hồi Cổ',
      tankFaction: 'CoSu',
      backName: 'Túc Mệnh Tiên Cổ',
      backSpecies: 'Túc Mệnh Tiên Cổ',
      backFaction: 'CoSu',
    },
  ];
  const preset = STORY_SQUAD_PARTNERS[(boss.stageNumber - 1) % STORY_SQUAD_PARTNERS.length];

  const team: BattleUnit[] = [];
  if (boss.stageNumber >= 2) {
    const guardArt =
      preset.tankFaction === 'NguThu' ? getPetArt(preset.tankSpecies) : getGuArt(preset.tankSpecies);
    const guardKit = getUnitSkillKit(preset.tankSpecies, preset.tankFaction);
    const guardHp = Math.round(bossHp * 0.56);
    team.push({
      id: 'e-0',
      slotIndex: 0,
      name: preset.tankName,
      subtitle: `Ải ${boss.stageNumber} • Tiền Phong`,
      artSrc: guardArt.src,
      artFilter: guardArt.filter,
      hp: guardHp,
      maxHp: guardHp,
      shield: Math.round(guardHp * 0.2),
      atk: Math.round(bossAtk * 0.78),
      def: Math.round(bossDef * 1.08),
      rage: 25,
      poisonTurns: 0,
      frozenTurns: 0,
      stunTurns: 0,
      armorBreakTurns: 0,
      kit: guardKit,
      vfxTheme: getUnitVfxTheme(preset.tankSpecies, preset.tankFaction),
      element: getUnitFiveElement(preset.tankSpecies, preset.tankFaction),
    });
  }

  team.push(mainBoss);

  if (boss.stageNumber >= 3) {
    const guardArt2 =
      preset.backFaction === 'NguThu' ? getPetArt(preset.backSpecies) : getGuArt(preset.backSpecies);
    const guardKit2 = getUnitSkillKit(preset.backSpecies, preset.backFaction);
    const guardHp2 = Math.round(bossHp * 0.54);
    team.push({
      id: 'e-2',
      slotIndex: 2,
      name: preset.backName,
      subtitle: `Ải ${boss.stageNumber} • Hậu Vệ Combo`,
      artSrc: guardArt2.src,
      artFilter: guardArt2.filter,
      hp: guardHp2,
      maxHp: guardHp2,
      shield: 0,
      atk: Math.round(bossAtk * 0.92),
      def: Math.round(bossDef * 0.88),
      rage: 35,
      poisonTurns: 0,
      frozenTurns: 0,
      stunTurns: 0,
      armorBreakTurns: 0,
      kit: guardKit2,
      vfxTheme: getUnitVfxTheme(preset.backSpecies, preset.backFaction),
      element: getUnitFiveElement(preset.backSpecies, preset.backFaction),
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
  arenaBadge,
  victoryTitle,
  victorySubtitle,
  onVictory,
  onDefeat,
  onExit,
}) => {
  const isNguThu = profile.faction === 'NguThu';
  const [playerTeam, setPlayerTeam] = useState<BattleUnit[]>(() => buildPlayerTeam(profile));
  const [enemyTeam, setEnemyTeam] = useState<BattleUnit[]>(() => buildEnemyTeam(boss, customEnemies));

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
  const [muted, setMuted] = useState(sfx.isMuted());

  const popupCounterRef = useRef(1);

  const alivePlayerUnits = playerTeam.filter((u) => u.hp > 0);
  const teamCombos = resolveAllTeamCombos(
    alivePlayerUnits.map((u) => u.name),
    profile.faction
  );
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
    toSlots: number[]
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

    const updatedActed = [...actedPlayerIds, actedId];
    const remaining = nextPlayerTeam.filter((u) => u.hp > 0 && !updatedActed.includes(u.id));

    if (remaining.length > 0) {
      setActedPlayerIds(updatedActed);
      const nextIdx = nextPlayerTeam.findIndex((u) => u.id === remaining[0].id);
      setActivePlayerIdx(nextIdx);
      setIsAnimating(false);
    } else {
      setActedPlayerIds([]);
      setTurnSide('enemy');
      setIsAnimating(false);
    }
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

    // Chỉ những đơn vị thuộc cặp Song Cổ (2 con) hoặc Tam Cổ (3 con) mới tham gia ra đòn!
    let comboActors = aliveAllies;
    if (teamCombo.participantKeywords && teamCombo.participantKeywords.length > 0) {
      const matched = aliveAllies.filter((u) => {
        const lower = u.name.toLowerCase();
        return teamCombo.participantKeywords!.some((kw) => lower.includes(kw));
      });
      if (matched.length >= 2) {
        comboActors = teamCombo.maxParticipants
          ? matched.slice(0, teamCombo.maxParticipants)
          : matched;
      }
    }

    setAttackingIds(comboActors.map((a) => a.id));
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
      const leadAlly = comboActors[0];
      if (leadAlly) {
        triggerCanvasVfx(
          leadAlly.name,
          teamCombo.vfxTheme,
          'combo',
          'player',
          leadAlly.slotIndex,
          'enemy',
          aliveEnemies.map((e) => e.slotIndex)
        );
      }
      comboActors.forEach((a) => {
        if (aliveEnemies[0]) {
          triggerDashLunge(a.id, 'player', a.slotIndex, 'enemy', aliveEnemies[0].slotIndex, 550);
        }
      });
      aliveEnemies.forEach((foe) => {
        const defFactor = teamCombo.bonusEffect === 'pierce_rage' ? 0.12 : 0.24;
        const raw = avgAtk * teamCombo.mult * (0.96 + Math.random() * 0.12);
        const dmg = Math.max(32, Math.round(raw - foe.def * defFactor));
        foe.hp = Math.max(0, foe.hp - dmg);
        if (teamCombo.bonusEffect === 'poison_lifesteal') foe.poisonTurns = Math.max(foe.poisonTurns, 3);
        if (teamCombo.vfxTheme === 'ice') foe.frozenTurns = Math.max(foe.frozenTurns, 1);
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
          a.rage = Math.min(100, a.rage + 30);
          addPopup('player', a.slotIndex, `⚡ +30 Nộ`, '#fbbf24');
        });
      } else if (teamCombo.bonusEffect === 'team_shield') {
        aliveAllies.forEach((a) => {
          const sh = Math.round(a.maxHp * 0.35);
          a.shield += sh;
          addPopup('player', a.slotIndex, `🛡️ +${sh}`, '#38bdf8');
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
    if (skillType === 'skill' && currentActor.rage < 35) return;
    if (skillType === 'ult' && currentActor.rage < 100) return;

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
      actor.rage = Math.min(100, actor.rage + 30 + extraRage);

      addPopup('player', actor.slotIndex, `🛡️ +${shieldGain} • +${healGain} HP`, '#38bdf8');
      setBattleLog(`🛡️ ${actor.name} vận công Hộ Thuẫn (+${shieldGain} khiên, hồi ${healGain} HP)!`);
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

    const activeEffect =
      skillType === 'ult' ? kit.ultEffect : skillType === 'skill' ? kit.skillEffect : 'damage';
    const isAoe = skillType === 'ult' && kit.ultIsAoe;
    const primaryTarget =
      nextEnemies.find((e) => e.id === selectedTargetId && e.hp > 0) ||
      nextEnemies.find((e) => e.hp > 0);
    if (primaryTarget) {
      triggerBeam('player', actor.slotIndex, 'enemy', primaryTarget.slotIndex, themeHex);
      triggerDashLunge(actor.id, 'player', actor.slotIndex, 'enemy', primaryTarget.slotIndex, skillType === 'ult' ? 800 : 620);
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
          targets.map((t) => t.slotIndex)
        );
      }

      const hpRatio = actor.hp / actor.maxHp;
      const berserkMult = kit.passiveType === 'berserk' ? 1 + (1 - hpRatio) * 0.45 : 1;
      const mult =
        (skillType === 'ult' ? kit.ultMult : skillType === 'skill' ? kit.skillMult : 1.0) *
        berserkMult;

      if (skillType === 'basic') actor.rage = Math.min(100, actor.rage + 35 + extraRage);
      if (skillType === 'skill') actor.rage = Math.min(100, Math.max(0, actor.rage - 35) + extraRage);
      if (skillType === 'ult') actor.rage = extraRage;

      const hitList: string[] = [];
      let totalDealt = 0;
      let anyBigHit = false;

      targets.forEach((t) => {
        // Hậu vệ (slot 2) được +15% Crit!
        const slotCritBonus = actor.slotIndex === 2 ? 0.15 : 0;
        const critChance =
          (skillType === 'ult' ? 0.35 : 0.18) +
          slotCritBonus +
          (kit.passiveType === 'crit_master' ? 0.25 : 0);
        const isCrit = Math.random() < critChance;
        const critMult = isCrit ? (kit.passiveType === 'crit_master' ? 1.7 : 1.45) : 1.0;

        // Ngũ Hành Tương Khắc (+30% / -15%)
        const elAdv = getElementAdvantage(actor.element, t.element);

        // Phá Giáp giảm 40% DEF
        let defFactor = t.armorBreakTurns > 0 ? 0.2 : 0.35;
        if (activeEffect === 'pierce') defFactor *= 0.5;
        if (kit.passiveType === 'armor_pierce') defFactor *= 0.6;

        // Đánh vào địch đang Đóng Băng tăng +20% sát thương phá băng
        const shatterMult = t.frozenTurns > 0 ? 1.2 : 1.0;

        const raw = actor.atk * mult * critMult * elAdv.mult * shatterMult * (0.94 + Math.random() * 0.12);
        const dmg = Math.max(14, Math.round(raw - t.def * defFactor));
        t.hp = Math.max(0, t.hp - dmg);
        t.rage = Math.min(100, t.rage + 15);
        totalDealt += dmg;
        hitList.push(t.id);

        if (isCrit || elAdv.relation === 'counter' || skillType === 'ult') anyBigHit = true;

        // Trạng thái chiến đấu nâng cao
        if (activeEffect === 'poison' || kit.passiveType === 'poison_master') {
          t.poisonTurns = Math.max(t.poisonTurns, 2);
        }
        if (activeEffect === 'pierce' && skillType !== 'basic') {
          t.armorBreakTurns = Math.max(t.armorBreakTurns, 2);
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
        (activeEffect === 'lifesteal' ? 0.38 : 0) + (kit.passiveType === 'lifesteal' ? 0.22 : 0);
      if (lifestealRate > 0 && totalDealt > 0) {
        const heal = Math.max(10, Math.round(totalDealt * lifestealRate));
        actor.hp = Math.min(actor.maxHp, actor.hp + heal);
        sfx.playHeal();
        addPopup('player', actor.slotIndex, `💚 +${heal} HP`, '#4ade80');
      }

      if (activeEffect === 'shield_strike') {
        const sh = Math.round(actor.maxHp * (skillType === 'ult' ? 0.32 : 0.22));
        actor.shield += sh;
        sfx.playShield();
        addPopup('player', actor.slotIndex, `🛡️ +${sh}`, '#38bdf8');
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
          alivePlayersNow.map((p) => p.slotIndex)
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
          pt.hp = Math.max(0, pt.hp - dmg);
          pt.rage = Math.min(100, pt.rage + 22);
          if (enemyComboMove.bonusEffect === 'poison_lifesteal') pt.poisonTurns = Math.max(pt.poisonTurns, 2);
          comboTotalDmg += dmg;
          comboHitList.push(pt.id);
          addPopup('player', pt.slotIndex, `🔥 ĐỊCH COMBO -${dmg}!`, '#f43f5e');
        }
        if (enemyComboMove.bonusEffect === 'team_shield') {
          aliveEnemies.forEach((e) => {
            e.shield += Math.round(e.maxHp * 0.18);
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

      // Hàm AI chọn mục tiêu thông minh: Ưu tiên kết liễu máu thấp -> Khắc hệ Ngũ Hành -> Phá giáp -> Xạ thủ / Hồi máu / Sắp Ulti!
      const pickSmartTarget = (attacker: BattleUnit, candidates: BattleUnit[]): BattleUnit => {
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
          // 4. Tiền Phong (slot 0) vẫn có khả năng thu hút nhẹ nhưng không khóa cứng AI thông minh
          if (pt.slotIndex === 0 && hpRatio > 0.45) score += 12;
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

        await new Promise((r) => setTimeout(r, 360));
        if (cancelled) return;

        setAttackingIds([foe.id]);
        const lowestAllyRatio = Math.min(...aliveEnemies.map((e) => e.hp / Math.max(1, e.maxHp)));
        const smartTarget = pickSmartTarget(foe, alivePlayers);
        const canExecute = smartTarget.hp + smartTarget.shield <= foe.atk * 1.5;

        // Quyết định chiêu thức thông minh: Dùng Ult khi đủ 100 Nộ; dùng Skill khi có thể kết liễu, hoặc cần hồi máu/khiên, hoặc Nộ >= 50
        const useUlt = foe.rage >= 100;
        const wantHealOrShield =
          (foe.kit.skillEffect === 'team_heal' || foe.kit.skillEffect === 'shield_strike') &&
          lowestAllyRatio < 0.72;
        const useSkill =
          !useUlt && foe.rage >= 50 && (canExecute || wantHealOrShield || foe.rage < 80);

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

        triggerBeam('enemy', foe.slotIndex, 'player', targets[0].slotIndex, '#f43f5e');
        triggerDashLunge(foe.id, 'enemy', foe.slotIndex, 'player', targets[0].slotIndex, useUlt ? 760 : 600);
        triggerCanvasVfx(
          foe.name,
          foe.vfxTheme,
          useUlt ? 'ult' : useSkill ? 'skill' : 'basic',
          'enemy',
          foe.slotIndex,
          'player',
          targets.map((t) => t.slotIndex)
        );

        const mult = useUlt
          ? Math.max(1.68, foe.kit.ultMult * 0.82)
          : useSkill
          ? Math.max(1.38, foe.kit.skillMult * 0.86)
          : 1.05;
        if (useUlt) foe.rage = 0;
        else if (useSkill) foe.rage = Math.max(0, foe.rage - 50);
        else foe.rage = Math.min(100, foe.rage + 35);

        nextEnemyCombo = Math.min(260, nextEnemyCombo + (useUlt ? 55 : useSkill ? 42 : 32));
        setEnemyComboGauge(nextEnemyCombo);

        const hitList: string[] = [];
        let totalDealtByFoe = 0;
        targets.forEach((pt) => {
          const elAdv = getElementAdvantage(foe.element, pt.element);
          const defFactor =
            activeEffect === 'pierce' ? 0.16 : pt.armorBreakTurns > 0 ? 0.2 : 0.34;
          const raw = foe.atk * mult * elAdv.mult * (0.94 + Math.random() * 0.14);
          const dmgBeforeShield = Math.max(12, Math.round(raw - pt.def * defFactor));
          let dmg = dmgBeforeShield;
          if (pt.shield > 0) {
            const absorbed = Math.min(pt.shield, dmg);
            pt.shield -= absorbed;
            dmg -= absorbed;
          }
          pt.hp = Math.max(0, pt.hp - dmg);
          pt.rage = Math.min(100, pt.rage + 18);
          totalDealtByFoe += dmg;
          hitList.push(pt.id);

          if (activeEffect === 'poison' && pt.hp > 0) {
            pt.poisonTurns = Math.max(pt.poisonTurns, 2);
          }
          if (activeEffect === 'pierce' && pt.hp > 0) {
            pt.armorBreakTurns = Math.max(pt.armorBreakTurns, 2);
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
        });

        // Hiệu ứng đặc biệt của kỹ năng phe địch (Hồi máu đội, Hút máu, Tạo khiên)
        if (activeEffect === 'lifesteal' && totalDealtByFoe > 0 && foe.hp > 0) {
          const heal = Math.max(14, Math.round(totalDealtByFoe * 0.3));
          foe.hp = Math.min(foe.maxHp, foe.hp + heal);
          addPopup('enemy', foe.slotIndex, `🩸 +${heal}`, '#f43f5e');
        } else if (activeEffect === 'shield_strike' && foe.hp > 0) {
          const sh = Math.round(foe.maxHp * 0.18);
          foe.shield += sh;
          addPopup('enemy', foe.slotIndex, `🛡️ +${sh}`, '#38bdf8');
        } else if (activeEffect === 'team_heal') {
          curEnemies.forEach((ally) => {
            if (ally.hp > 0) {
              const heal = Math.round(ally.maxHp * 0.16);
              ally.hp = Math.min(ally.maxHp, ally.hp + heal);
              addPopup('enemy', ally.slotIndex, `💚 +${heal}`, '#4ade80');
            }
          });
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
      });
      setPlayerTeam([...curPlayers]);

      const firstAliveIdx = curPlayers.findIndex((p) => p.hp > 0);
      setActivePlayerIdx(firstAliveIdx >= 0 ? firstAliveIdx : 0);
      setTurnNumber((t) => t + 1);
      setTurnSide('player');
      setIsAnimating(false);
    };

    runEnemyTurns();
    return () => {
      cancelled = true;
    };
  }, [turnSide, phase]);

  // Auto-Battle
  useEffect(() => {
    if (!autoBattle || turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor) {
      return;
    }
    const timer = setTimeout(() => {
      if (teamCombo && comboGauge >= COMBO_MAX_GAUGE) executeTeamCombo();
      else if (currentActor.rage >= 100) executePlayerSkill('ult');
      else if (currentActor.hp < currentActor.maxHp * 0.35 && currentActor.shield === 0)
        executePlayerSkill('guard');
      else if (currentActor.rage >= 35) executePlayerSkill('skill');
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
              transform: 'translate(-50%, -65%) scale(1.04)',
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
          transform: `translate(-50%, -65%) ${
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
        <div className="mt-1 w-36 text-center bg-[#060d14]/90 border border-amber-500/35 rounded-lg px-2 py-1 backdrop-blur-md shadow-xl">
          <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold text-white">
            <span className="truncate">{unit.name}</span>
            <span className="text-[9px] shrink-0">{FIVE_ELEMENT_META[unit.element].icon}</span>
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
              style={{ width: `${Math.min(100, unit.rage)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[9px] font-mono text-slate-300 mt-0.5">
            <span>
              {unit.hp}/{unit.maxHp}
            </span>
            <span className="flex items-center gap-1">
              {unit.armorBreakTurns > 0 && <span title="Phá Giáp">💔</span>}
              {unit.poisonTurns > 0 && <span title="Độc/Thiêu đốt">☠️{unit.poisonTurns}</span>}
              <span className="text-amber-300">⚡{unit.rage}%</span>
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
            onClick={() => setAutoBattle(!autoBattle)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
              autoBattle
                ? 'bg-emerald-950/85 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/50'
            }`}
          >
            {autoBattle ? <Bot className="w-4 h-4" /> : <Hand className="w-4 h-4" />}
            {autoBattle ? 'Tự Đánh: BẬT' : 'Đánh Tay'}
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
            resolvePetGuardianBonds(playerTeam.map((u) => u.name)).map((b) => (
              <div
                key={b.id}
                className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-400/50 backdrop-blur-md text-[10px] font-extrabold text-emerald-200 shadow-lg"
              >
                {b.icon} {b.name} ({b.statSummary})
              </div>
            ))}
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

        {/* Đội hình Người chơi (Phía Dưới-Trái — tối đa 3 đơn vị) */}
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
            <span className="font-mono text-[10px] text-cyan-300">
              {FIVE_ELEMENT_META[currentActor.element].icon} Hệ {FIVE_ELEMENT_META[currentActor.element].label} • {currentActor.name} • ATK {currentActor.atk} • DEF {currentActor.def}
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
              turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor || currentActor.rage < 35
            }
            onClick={() => executePlayerSkill('skill')}
            className="p-2.5 rounded-xl border border-purple-500/50 bg-purple-950/55 hover:bg-purple-900/70 disabled:opacity-40 text-left transition"
          >
            <div className="text-xs font-extrabold text-purple-200 flex items-center justify-between gap-1">
              <span className="flex items-center gap-1.5 truncate">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {currentActor?.kit.skillName || 'Tuyệt Kỹ'}
              </span>
              <span className="text-[9px] font-mono text-purple-300 shrink-0">35 Nộ</span>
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
              turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor || currentActor.rage < 100
            }
            onClick={() => executePlayerSkill('ult')}
            className={`p-2.5 rounded-xl border text-left transition ${
              currentActor && currentActor.rage >= 100
                ? 'border-amber-300 bg-gradient-to-r from-amber-600/40 to-rose-600/40 shadow-lg shadow-amber-500/25 animate-pulse'
                : 'border-amber-400/60 bg-gradient-to-r from-amber-950/80 to-rose-950/80'
            } hover:brightness-115 disabled:opacity-40`}
          >
            <div className="text-xs font-extrabold text-amber-200 flex items-center justify-between gap-1">
              <span className="flex items-center gap-1.5 truncate">
                <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                {currentActor?.kit.ultName || 'Đại Chiêu'}
              </span>
              <span className="text-[9px] font-mono text-amber-300 shrink-0">100 Nộ</span>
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
