import React, { useState, useEffect, useRef } from 'react';
import { PlayerProfile, Faction } from '../types';
import { StoryBoss } from '../data/storyEngine';
import {
  getUnitSkillKit,
  getUnitVfxTheme,
  resolveTeamCombo,
  UnitSkillKit,
  VfxTheme,
} from '../data/combatSkills';
import { getPetArt, getGuArt } from '../utils/petAssets';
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

interface TopDownBossArenaProps {
  profile: PlayerProfile;
  boss: StoryBoss;
  customEnemies?: CustomEnemySpec[];
  arenaBadge?: string;
  victoryTitle?: string;
  victorySubtitle?: string;
  onVictory: () => void;
  onDefeat: () => void;
  onExit: () => void;
}

interface BattleUnit {
  id: string;
  slotIndex: number; // 0, 1, 2
  name: string;
  subtitle: string;
  artSrc: string;
  artFilter?: string;
  hp: number;
  maxHp: number;
  shield: number;
  atk: number;
  def: number;
  rage: number; // 0..100
  poisonTurns: number;
  isBoss?: boolean;
  kit: UnitSkillKit;
  vfxTheme: VfxTheme;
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

function buildPlayerTeam(profile: PlayerProfile): BattleUnit[] {
  const isNguThu = profile.faction === 'NguThu';
  const streakBonus = profile.current_streak_days * 8;
  const tuViAtkBonus = Math.floor(profile.tu_vi_exp / 45);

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
          def: 12,
          rage: kit.passiveType === 'rage_boost' ? 50 : 30,
          poisonTurns: 0,
          kit,
          vfxTheme: getUnitVfxTheme('Nguyệt Quang Cổ', 'CoSu'),
        },
      ];
    }
    return gus.map((g, idx) => {
      const art = getGuArt(g.name);
      const kit = getUnitSkillKit(g.name, 'CoSu', g.skill_name);
      const maxHp = Math.max(150, 110 + g.hp_bonus * 2 + streakBonus);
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
        atk: Math.max(24, 18 + g.atk_bonus + tuViAtkBonus),
        def: Math.max(10, 6 + g.def_bonus),
        rage: kit.passiveType === 'rage_boost' ? 50 : 25,
        poisonTurns: 0,
        kit,
        vfxTheme: getUnitVfxTheme(g.name, 'CoSu'),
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
          def: 13,
          rage: kit.passiveType === 'rage_boost' ? 50 : 30,
          poisonTurns: 0,
          kit,
          vfxTheme: getUnitVfxTheme('Hỏa Hồ', 'NguThu'),
        },
      ];
    }
    return pets.map((p, idx) => {
      const art = getPetArt(p.species);
      const kit = getUnitSkillKit(p.species || p.name, 'NguThu', p.skill_name);
      const maxHp = Math.max(160, p.hp * 2 + streakBonus);
      return {
        id: `p-${idx}`,
        slotIndex: idx,
        name: p.name || p.species,
        subtitle: `Lv.${p.level} • ${p.rarity}`,
        artSrc: art.src,
        artFilter: art.filter,
        hp: maxHp,
        maxHp,
        shield: kit.passiveType === 'thorns' ? Math.round(maxHp * 0.2) : 0,
        atk: Math.max(24, p.atk + tuViAtkBonus),
        def: Math.max(10, p.def),
        rage: kit.passiveType === 'rage_boost' ? 50 : 25,
        poisonTurns: 0,
        kit,
        vfxTheme: getUnitVfxTheme(p.species || p.name, 'NguThu'),
      };
    });
  }
}

function buildEnemyTeam(boss: StoryBoss, customEnemies?: CustomEnemySpec[]): BattleUnit[] {
  if (customEnemies && customEnemies.length > 0) {
    return customEnemies.map((ce) => {
      const art =
        ce.faction === 'NguThu' ? getPetArt(ce.unitSpecies) : getGuArt(ce.unitSpecies);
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
        isBoss: ce.isBoss,
        kit: {
          ...kit,
          skillName: ce.skillName || kit.skillName,
          ultName: ce.ultName || kit.ultName,
        },
        vfxTheme: getUnitVfxTheme(ce.unitSpecies, ce.faction),
      };
    });
  }

  const bossArt =
    boss.faction === 'NguThu' ? getPetArt(boss.unitName) : getGuArt(boss.unitName);
  const bossKit = getUnitSkillKit(boss.unitName, boss.faction, boss.skillName);

  const mainBoss: BattleUnit = {
    id: 'e-1',
    slotIndex: 1,
    name: boss.bossName,
    subtitle: boss.bossRealm,
    artSrc: bossArt.src,
    artFilter: bossArt.filter,
    hp: boss.maxHp,
    maxHp: boss.maxHp,
    shield: 0,
    atk: boss.atk,
    def: boss.def,
    rage: 20,
    poisonTurns: 0,
    isBoss: true,
    kit: {
      ...bossKit,
      skillName: boss.skillName,
      ultName: boss.ultimateName,
    },
    vfxTheme: getUnitVfxTheme(boss.unitName, boss.faction),
  };

  const team: BattleUnit[] = [];
  if (boss.stageNumber >= 2) {
    const guardArt = getGuArt('Thiết Bì Cổ');
    const guardHp = Math.round(boss.maxHp * 0.42);
    team.push({
      id: 'e-0',
      slotIndex: 0,
      name: 'Hộ Pháp Ma Ảnh',
      subtitle: `Ải ${boss.stageNumber} • Tiền Phong`,
      artSrc: guardArt.src,
      artFilter: 'hue-rotate(140deg) saturate(1.2)',
      hp: guardHp,
      maxHp: guardHp,
      shield: 0,
      atk: Math.round(boss.atk * 0.65),
      def: Math.round(boss.def * 0.8),
      rage: 0,
      poisonTurns: 0,
      kit: getUnitSkillKit('Thiết Bì Cổ', 'CoSu'),
      vfxTheme: 'ice',
    });
  }

  team.push(mainBoss);

  if (boss.stageNumber >= 3) {
    const guardArt2 = getPetArt('U Minh Thương Lang');
    const guardHp2 = Math.round(boss.maxHp * 0.45);
    team.push({
      id: 'e-2',
      slotIndex: 2,
      name: 'Huyết Sát Yêu Linh',
      subtitle: `Ải ${boss.stageNumber} • Hậu Vệ`,
      artSrc: guardArt2.src,
      artFilter: 'hue-rotate(-40deg) saturate(1.3)',
      hp: guardHp2,
      maxHp: guardHp2,
      shield: 0,
      atk: Math.round(boss.atk * 0.72),
      def: Math.round(boss.def * 0.75),
      rage: 0,
      poisonTurns: 0,
      kit: getUnitSkillKit('Hỏa Hồ', 'NguThu'),
      vfxTheme: 'blood',
    });
  }

  return team;
}

function getThemeColors(theme: VfxTheme): {
  bg: string;
  border: string;
  text: string;
  glow: string;
} {
  switch (theme) {
    case 'fire':
      return {
        bg: 'from-orange-600/45 via-red-600/35 to-amber-500/20',
        border: 'border-orange-400',
        text: 'text-amber-200',
        glow: 'rgba(249,115,22,0.7)',
      };
    case 'lightning':
      return {
        bg: 'from-purple-600/45 via-indigo-600/35 to-amber-400/25',
        border: 'border-amber-300',
        text: 'text-yellow-200',
        glow: 'rgba(168,85,247,0.75)',
      };
    case 'ice':
      return {
        bg: 'from-cyan-500/45 via-sky-600/35 to-blue-900/30',
        border: 'border-cyan-300',
        text: 'text-cyan-100',
        glow: 'rgba(34,211,238,0.7)',
      };
    case 'blood':
      return {
        bg: 'from-rose-700/50 via-purple-900/40 to-red-950/30',
        border: 'border-rose-400',
        text: 'text-rose-200',
        glow: 'rgba(225,29,72,0.75)',
      };
    case 'time':
      return {
        bg: 'from-emerald-500/40 via-amber-500/35 to-teal-900/30',
        border: 'border-emerald-300',
        text: 'text-emerald-100',
        glow: 'rgba(16,185,129,0.7)',
      };
    default:
      return {
        bg: 'from-amber-500/45 via-rose-500/30 to-slate-900/30',
        border: 'border-amber-300',
        text: 'text-amber-100',
        glow: 'rgba(245,158,11,0.7)',
      };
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
  const [enemyTeam, setEnemyTeam] = useState<BattleUnit[]>(() =>
    buildEnemyTeam(boss, customEnemies)
  );

  const [turnSide, setTurnSide] = useState<'player' | 'enemy'>('player');
  const [turnNumber, setTurnNumber] = useState(1);
  const [activePlayerIdx, setActivePlayerIdx] = useState(0);
  const [actedPlayerIds, setActedPlayerIds] = useState<string[]>([]);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('e-1');

  const [comboGauge, setComboGauge] = useState<number>(35);
  const [isAnimating, setIsAnimating] = useState(false);
  const [attackingIds, setAttackingIds] = useState<string[]>([]);
  const [hitIds, setHitIds] = useState<string[]>([]);
  const [activeVfx, setActiveVfx] = useState<ActiveVfxBanner | null>(null);
  const [arenaShake, setArenaShake] = useState(false);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [battleLog, setBattleLog] = useState<string>(
    `⚔️ ${arenaBadge || `Ải ${boss.stageNumber}`} khai chiến! Chọn Tuyệt Kỹ, Đại Chiêu hoặc tích Chân Nguyên Hợp Kích!`
  );
  const [phase, setPhase] = useState<'fighting' | 'won' | 'lost'>('fighting');
  const [autoBattle, setAutoBattle] = useState(false);

  const popupCounterRef = useRef(1);

  const alivePlayerUnits = playerTeam.filter((u) => u.hp > 0);
  const teamCombo = resolveTeamCombo(
    alivePlayerUnits.map((u) => u.name),
    profile.faction
  );

  const addPopup = (side: 'player' | 'enemy', slotIndex: number, text: string, color: string) => {
    const id = popupCounterRef.current++;
    setPopups((prev) => [...prev, { id, side, slotIndex, text, color }]);
    setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 950);
  };

  const triggerCinematicVfx = (banner: ActiveVfxBanner, durationMs = 950) => {
    setActiveVfx(banner);
    setArenaShake(true);
    setTimeout(() => setArenaShake(false), 450);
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

  const finishPlayerUnitTurn = (
    actedId: string,
    nextPlayerTeam: BattleUnit[],
    nextEnemyTeam: BattleUnit[]
  ) => {
    if (nextEnemyTeam.every((e) => e.hp <= 0)) {
      setPhase('won');
      confetti({ particleCount: 160, spread: 95, origin: { y: 0.5 } });
      setBattleLog(`🏆 Toàn thắng trước ${boss.bossName}!`);
      setTimeout(onVictory, 1100);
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

  // =========================================================================
  // THI TRIỂN SÁT CHIÊU HỢP KÍCH (COMBO CỔ TRÙNG / TRẬN PHÁP LINH THÚ)
  // =========================================================================
  const executeTeamCombo = () => {
    if (
      isAnimating ||
      turnSide !== 'player' ||
      phase !== 'fighting' ||
      !teamCombo ||
      comboGauge < 100
    ) {
      return;
    }

    setIsAnimating(true);
    setComboGauge(0);

    const nextPlayers = playerTeam.map((u) => ({ ...u }));
    const nextEnemies = enemyTeam.map((e) => ({ ...e }));
    const aliveAllies = nextPlayers.filter((u) => u.hp > 0);
    const aliveEnemies = nextEnemies.filter((e) => e.hp > 0);

    setAttackingIds(aliveAllies.map((a) => a.id));
    triggerCinematicVfx(
      {
        kind: 'combo',
        title: teamCombo.name,
        subtitle: teamCombo.subtitle,
        theme: teamCombo.vfxTheme,
        portraits: aliveAllies.map((a) => ({ src: a.artSrc, filter: a.artFilter, name: a.name })),
      },
      1150
    );

    const avgAtk =
      aliveAllies.reduce((sum, a) => sum + a.atk, 0) / Math.max(1, aliveAllies.length);
    const hitList: string[] = [];
    let totalDealt = 0;

    setTimeout(() => {
      aliveEnemies.forEach((foe) => {
        const defFactor = teamCombo.bonusEffect === 'pierce_rage' ? 0.14 : 0.25;
        const raw = avgAtk * teamCombo.mult * (0.96 + Math.random() * 0.12);
        const dmg = Math.max(30, Math.round(raw - foe.def * defFactor));
        foe.hp = Math.max(0, foe.hp - dmg);
        if (teamCombo.bonusEffect === 'poison_lifesteal') {
          foe.poisonTurns = Math.max(foe.poisonTurns, 3);
        }
        totalDealt += dmg;
        hitList.push(foe.id);
        addPopup('enemy', foe.slotIndex, `🔥 COMBO -${dmg}!`, '#fde047');
      });

      // Hiệu ứng phụ đặc biệt của Sát Chiêu Hợp Kích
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
      setBattleLog(`🔥 SÁT CHIÊU HỢP KÍCH [${teamCombo.name}] bùng nổ gây ${totalDealt} sát thương toàn sân!`);

      setTimeout(() => {
        setAttackingIds([]);
        setHitIds([]);
        if (nextEnemies.every((e) => e.hp <= 0)) {
          setPhase('won');
          confetti({ particleCount: 180, spread: 105, origin: { y: 0.5 } });
          setTimeout(onVictory, 1000);
        } else {
          // Hợp kích không tốn lượt đánh của đơn vị hiện tại!
          setIsAnimating(false);
        }
      }, 650);
    }, 380);
  };

  // Thực hiện 1 chiêu thức của đơn vị đang tới lượt
  const executePlayerSkill = (skillType: 'basic' | 'skill' | 'guard' | 'ult') => {
    if (isAnimating || turnSide !== 'player' || phase !== 'fighting' || !currentActor) return;
    if (skillType === 'skill' && currentActor.rage < 35) return;
    if (skillType === 'ult' && currentActor.rage < 100) return;

    setIsAnimating(true);
    setAttackingIds([currentActor.id]);
    setComboGauge((prev) => Math.min(100, prev + (skillType === 'ult' ? 35 : 25)));

    const nextPlayers = playerTeam.map((u) => ({ ...u }));
    const nextEnemies = enemyTeam.map((e) => ({ ...e }));
    const actor = nextPlayers.find((u) => u.id === currentActor.id)!;
    const kit = actor.kit;
    const extraRage = kit.passiveType === 'rage_boost' ? 15 : 0;

    if (skillType === 'guard') {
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
      }, 480);
      return;
    }

    // Nếu tung ĐẠI CHIÊU (ULTI) -> Bật hiệu ứng cắt cảnh đặc biệt!
    if (skillType === 'ult') {
      triggerCinematicVfx(
        {
          kind: 'ult',
          title: kit.ultName,
          subtitle: `ĐẠI CHIÊU TUYỆT THẾ • ${actor.name}`,
          theme: actor.vfxTheme,
          portraits: [{ src: actor.artSrc, filter: actor.artFilter, name: actor.name }],
        },
        950
      );
    }

    const delayHit = skillType === 'ult' ? 340 : 60;

    setTimeout(() => {
      const activeEffect =
        skillType === 'ult'
          ? kit.ultEffect
          : skillType === 'skill'
          ? kit.skillEffect
          : 'damage';

      const isAoe = skillType === 'ult' && kit.ultIsAoe;
      const targets = isAoe
        ? nextEnemies.filter((e) => e.hp > 0)
        : [
            nextEnemies.find((e) => e.id === selectedTargetId && e.hp > 0) ||
              nextEnemies.find((e) => e.hp > 0)!,
          ].filter(Boolean);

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

      targets.forEach((t) => {
        const critChance =
          (skillType === 'ult' ? 0.35 : 0.18) + (kit.passiveType === 'crit_master' ? 0.25 : 0);
        const isCrit = Math.random() < critChance;
        const critMult = isCrit ? (kit.passiveType === 'crit_master' ? 1.7 : 1.45) : 1.0;

        let defFactor = 0.35;
        if (activeEffect === 'pierce') defFactor *= 0.5;
        if (kit.passiveType === 'armor_pierce') defFactor *= 0.6;

        const raw = actor.atk * mult * critMult * (0.94 + Math.random() * 0.12);
        const dmg = Math.max(14, Math.round(raw - t.def * defFactor));
        t.hp = Math.max(0, t.hp - dmg);
        t.rage = Math.min(100, t.rage + 15);
        totalDealt += dmg;
        hitList.push(t.id);

        if (activeEffect === 'poison' || kit.passiveType === 'poison_master') {
          t.poisonTurns = Math.max(t.poisonTurns, 2);
        }

        addPopup(
          'enemy',
          t.slotIndex,
          skillType === 'ult' ? `⚡ -${dmg}!` : isCrit ? `💥 -${dmg}!` : `-${dmg}`,
          skillType === 'ult' ? '#fde047' : isCrit ? '#fb923c' : '#a5f3fc'
        );
      });

      const lifestealRate =
        (activeEffect === 'lifesteal' ? 0.38 : 0) + (kit.passiveType === 'lifesteal' ? 0.22 : 0);
      if (lifestealRate > 0 && totalDealt > 0) {
        const heal = Math.max(10, Math.round(totalDealt * lifestealRate));
        actor.hp = Math.min(actor.maxHp, actor.hp + heal);
        addPopup('player', actor.slotIndex, `💚 +${heal} HP`, '#4ade80');
      }

      if (activeEffect === 'shield_strike') {
        const sh = Math.round(actor.maxHp * (skillType === 'ult' ? 0.32 : 0.22));
        actor.shield += sh;
        addPopup('player', actor.slotIndex, `🛡️ +${sh}`, '#38bdf8');
      }

      if (activeEffect === 'team_heal') {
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
      }, 540);
    }, delayHit);
  };

  // Lượt phe địch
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
      }
      setEnemyTeam([...curEnemies]);

      if (curEnemies.every((e) => e.hp <= 0)) {
        if (!cancelled) {
          setPhase('won');
          confetti({ particleCount: 150, spread: 95, origin: { y: 0.5 } });
          setBattleLog(`🏆 Độc / Hỏa diễm đã kết liễu đội hình ${boss.bossName}!`);
          setIsAnimating(false);
          setTimeout(onVictory, 1000);
        }
        return;
      }

      const aliveEnemies = curEnemies.filter((e) => e.hp > 0);
      for (const foe of aliveEnemies) {
        if (cancelled) return;
        const alivePlayers = curPlayers.filter((p) => p.hp > 0);
        if (alivePlayers.length === 0) break;

        await new Promise((r) => setTimeout(r, 420));
        if (cancelled) return;

        setAttackingIds([foe.id]);
        const useUlt = foe.rage >= 100;
        const useSkill = !useUlt && foe.rage >= 50 && Math.random() < 0.55;

        if (useUlt) {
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
        }

        const targets = useUlt
          ? alivePlayers
          : [alivePlayers[Math.floor(Math.random() * alivePlayers.length)]];

        const mult = useUlt ? 1.45 : useSkill ? 1.25 : 1.0;
        if (useUlt) foe.rage = 0;
        else if (useSkill) foe.rage = Math.max(0, foe.rage - 50);
        else foe.rage = Math.min(100, foe.rage + 30);

        const hitList: string[] = [];
        targets.forEach((pt) => {
          const raw = foe.atk * mult * (0.92 + Math.random() * 0.14);
          const dmgBeforeShield = Math.max(10, Math.round(raw - pt.def * 0.35));
          let dmg = dmgBeforeShield;
          if (pt.shield > 0) {
            const absorbed = Math.min(pt.shield, dmg);
            pt.shield -= absorbed;
            dmg -= absorbed;
          }
          pt.hp = Math.max(0, pt.hp - dmg);
          pt.rage = Math.min(100, pt.rage + 18);
          hitList.push(pt.id);
          addPopup(
            'player',
            pt.slotIndex,
            dmg > 0 ? `-${dmg}` : '🛡️ CHẶN!',
            dmg > 0 ? '#fb7185' : '#38bdf8'
          );

          if (pt.kit.passiveType === 'thorns' && foe.hp > 0) {
            const reflect = Math.max(8, Math.round(dmgBeforeShield * 0.25));
            foe.hp = Math.max(0, foe.hp - reflect);
            addPopup('enemy', foe.slotIndex, `❄️ Phản -${reflect}`, '#67e8f9');
          }
        });

        setHitIds(hitList);
        setPlayerTeam([...curPlayers]);
        setEnemyTeam([...curEnemies]);
        setBattleLog(
          `🔥 ${foe.name} tung [${useUlt ? foe.kit.ultName : useSkill ? foe.kit.skillName : 'Ma Kích'}]!`
        );

        await new Promise((r) => setTimeout(r, 500));
        if (cancelled) return;
        setAttackingIds([]);
        setHitIds([]);
      }

      if (cancelled) return;

      if (curEnemies.every((e) => e.hp <= 0)) {
        setPhase('won');
        confetti({ particleCount: 150, spread: 95, origin: { y: 0.5 } });
        setBattleLog(`🏆 Đòn phản thương đã hạ gục ${boss.bossName}!`);
        setIsAnimating(false);
        setTimeout(onVictory, 1000);
        return;
      }

      if (curPlayers.every((p) => p.hp <= 0)) {
        setPhase('lost');
        setBattleLog(`💀 Toàn đội đã bại trận trước ${boss.bossName}!`);
        setIsAnimating(false);
        setTimeout(onDefeat, 1100);
        return;
      }

      curPlayers.forEach((p) => {
        if (p.hp > 0 && p.kit.passiveType === 'regen' && p.hp < p.maxHp) {
          const heal = Math.max(10, Math.round(p.maxHp * 0.08));
          p.hp = Math.min(p.maxHp, p.hp + heal);
          addPopup('player', p.slotIndex, `🌿 +${heal}`, '#4ade80');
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

  // Auto-Battle (ưu tiên tung Sát Chiêu Hợp Kích khi đầy 100%)
  useEffect(() => {
    if (!autoBattle || turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor) {
      return;
    }
    const timer = setTimeout(() => {
      if (teamCombo && comboGauge >= 100) executeTeamCombo();
      else if (currentActor.rage >= 100) executePlayerSkill('ult');
      else if (currentActor.hp < currentActor.maxHp * 0.35 && currentActor.shield === 0)
        executePlayerSkill('guard');
      else if (currentActor.rage >= 35) executePlayerSkill('skill');
      else executePlayerSkill('basic');
    }, 480);
    return () => clearTimeout(timer);
  }, [autoBattle, turnSide, isAnimating, phase, currentActor, actedPlayerIds, comboGauge]);

  const renderSlot = (unit: BattleUnit | undefined, side: 'player' | 'enemy', slotIdx: number) => {
    const slotLabels = ['Tiền Phong', 'Trung Quân', 'Hậu Vệ'];
    const slotPopups = popups.filter((p) => p.side === side && p.slotIndex === slotIdx);

    const arcOffset =
      slotIdx === 1
        ? side === 'player'
          ? '-translate-y-2'
          : 'translate-y-2'
        : '';

    if (!unit) {
      return (
        <div
          key={`${side}-empty-${slotIdx}`}
          className={`relative flex flex-col items-center justify-end w-28 sm:w-32 h-28 ${arcOffset}`}
        >
          <div className="w-24 h-10 rounded-full border border-dashed border-amber-500/25 bg-black/35 flex flex-col items-center justify-center text-center shadow-inner">
            <span className="text-[9px] text-slate-500 font-semibold">{slotLabels[slotIdx]}</span>
            {side === 'player' && <span className="text-[8px] text-slate-600">Trống (3/3)</span>}
          </div>
        </div>
      );
    }

    const isDead = unit.hp <= 0;
    const isAttacking = attackingIds.includes(unit.id);
    const isHit = hitIds.includes(unit.id);
    const isSelectedActor =
      side === 'player' && currentActor?.id === unit.id && turnSide === 'player' && !isDead;
    const isActed = side === 'player' && actedPlayerIds.includes(unit.id);
    const isSelectedTarget = side === 'enemy' && selectedTargetId === unit.id && !isDead;
    const depthScale = side === 'enemy' ? 'scale-90 sm:scale-95' : 'scale-100 sm:scale-105';

    return (
      <div
        key={unit.id}
        onClick={() => {
          if (side === 'enemy' && !isDead) setSelectedTargetId(unit.id);
          if (side === 'player' && !isDead && !isActed && turnSide === 'player' && !isAnimating) {
            const idx = playerTeam.findIndex((p) => p.id === unit.id);
            if (idx >= 0) setActivePlayerIdx(idx);
          }
        }}
        className={`relative flex flex-col items-center transition-all duration-300 select-none ${arcOffset} ${depthScale} ${
          isDead ? 'opacity-25 grayscale scale-75' : 'cursor-pointer'
        } ${
          isAttacking
            ? side === 'player'
              ? '-translate-y-12 scale-95 z-20'
              : 'translate-y-12 scale-110 z-20'
            : ''
        } ${isHit ? 'animate-pulse brightness-150' : ''}`}
      >
        {slotPopups.map((pop) => (
          <div
            key={pop.id}
            className="absolute -top-7 left-1/2 -translate-x-1/2 z-30 font-black text-sm whitespace-nowrap drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] animate-bounce pointer-events-none"
            style={{ color: pop.color }}
          >
            {pop.text}
          </div>
        ))}

        {isSelectedTarget && (
          <div className="absolute -top-6 flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600/95 text-white text-[9px] font-extrabold shadow animate-bounce z-20">
            <Crosshair className="w-2.5 h-2.5" /> MỤC TIÊU
          </div>
        )}
        {isSelectedActor && (
          <div className="absolute -top-6 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black shadow z-20">
            ★ TỚI LƯỢT
          </div>
        )}

        <div className="relative flex flex-col items-center">
          <div
            className={`absolute -bottom-2.5 w-24 h-7 rounded-full border transition-all -z-10 ${
              isSelectedActor
                ? 'bg-amber-400/25 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.55)]'
                : isSelectedTarget
                ? 'bg-rose-500/25 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.55)]'
                : side === 'player'
                ? 'bg-cyan-500/15 border-cyan-400/45'
                : 'bg-rose-500/15 border-rose-500/45'
            }`}
          />
          <div className="absolute -bottom-1.5 w-16 h-4 rounded-full bg-black/75 blur-xs -z-10" />

          <div
            className={`relative rounded-2xl p-1 transition-all bg-gradient-to-b from-amber-300/30 to-black/80 ${
              unit.isBoss ? 'w-24 h-24' : 'w-20 h-20'
            } ${
              isSelectedActor
                ? 'ring-2 ring-amber-300 shadow-[0_8px_24px_rgba(251,191,36,0.45)]'
                : isSelectedTarget
                ? 'ring-2 ring-rose-400 shadow-[0_8px_24px_rgba(244,63,94,0.45)]'
                : side === 'player'
                ? 'ring-1 ring-cyan-400/60 shadow-xl'
                : 'ring-1 ring-rose-500/60 shadow-xl'
            } ${isActed && !isDead ? 'opacity-65' : ''}`}
          >
            {unit.shield > 0 && !isDead && (
              <div className="absolute -inset-1.5 rounded-2xl border-2 border-cyan-300/80 animate-pulse pointer-events-none" />
            )}
            {unit.poisonTurns > 0 && !isDead && (
              <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-purple-700 border border-purple-300 text-[9px] font-bold text-white shadow z-10">
                ☠️{unit.poisonTurns}
              </span>
            )}
            <div className="w-full h-full rounded-xl overflow-hidden bg-black border border-white/15">
              <img
                src={unit.artSrc}
                alt={unit.name}
                className="w-full h-full object-cover"
                style={{ filter: unit.artFilter }}
              />
            </div>
          </div>
        </div>

        <div className="mt-3 w-32 text-center bg-black/80 border border-amber-500/25 rounded-lg px-2 py-1 backdrop-blur-md shadow-lg">
          <div className="text-[10px] font-extrabold text-white truncate">{unit.name}</div>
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
            <span className="text-amber-300">⚡{unit.rage}%</span>
          </div>
        </div>
      </div>
    );
  };

  const vfxStyle = activeVfx ? getThemeColors(activeVfx.theme) : null;

  return (
    <div
      className={`rounded-2xl border border-amber-500/40 bg-[#050c0b] overflow-hidden shadow-2xl transition-transform ${
        arenaShake ? 'translate-x-1 -translate-y-0.5' : ''
      }`}
    >
      {/* Top Arena Header */}
      <div className="px-4 py-2.5 bg-gradient-to-r from-red-950/75 via-[#0f1413] to-black border-b border-amber-500/25 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExit}
            className="p-1.5 rounded-lg bg-black/50 hover:bg-slate-800 border border-slate-700 text-slate-300"
            title="Rút lui"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-600/30 border border-rose-400/50 text-rose-200 font-bold">
                {arenaBadge || `ẢI ${boss.stageNumber}`} • LƯỢT {turnNumber}
              </span>
              <span className="text-xs font-extrabold text-amber-100">
                {turnSide === 'player' ? '⚡ Lượt Đội Hình Của Bạn' : '🔥 Lượt Đối Thủ'}
              </span>
            </div>
            <p className="text-[11px] text-amber-200/80 mt-0.5">{battleLog}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAutoBattle(!autoBattle)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition ${
            autoBattle
              ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/50'
          }`}
        >
          {autoBattle ? <Bot className="w-3.5 h-3.5" /> : <Hand className="w-3.5 h-3.5" />}
          {autoBattle ? 'Tự Đánh: BẬT' : 'Đánh Tay'}
        </button>
      </div>

      {/* SÂN ĐẤU 2.5D GÓC NHÌN TOP-DOWN 3/4 */}
      <div className="relative px-4 py-6 min-h-[370px] flex flex-col justify-between gap-6 overflow-hidden bg-[#040908]">
        <img
          src={isNguThu ? '/assets/dong-phu-bg.jpg' : '/assets/co-quang-bg.jpg'}
          alt="Cảnh quan đấu trường"
          className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#040a09]/75 via-[#071613]/65 to-[#030706]/95 pointer-events-none" />

        {/* Mặt sàn đá Bát Quái nghiêng góc 3/4 */}
        <div
          className="absolute inset-x-0 bottom-0 top-10 pointer-events-none flex items-center justify-center overflow-hidden"
          style={{ perspective: '760px' }}
        >
          <div
            className="w-[115%] h-[360px] rounded-[40px] border-2 border-amber-500/35 bg-[radial-gradient(ellipse_at_center,_rgba(20,58,48,0.88)_0%,_rgba(8,24,20,0.92)_60%,_rgba(3,10,9,0.98)_100%)] shadow-[inset_0_0_60px_rgba(245,158,11,0.12)] relative"
            style={{
              transform: 'rotateX(55deg) translateY(18px)',
              transformOrigin: 'center center',
            }}
          >
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(245,158,11,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.28) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-60 h-60 rounded-full border-2 border-amber-400/30" />
              <div className="absolute w-80 h-80 rounded-full border border-dashed border-amber-400/20" />
              <div className="absolute inset-x-10 top-1/2 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
            </div>
          </div>
        </div>

        {/* Hàng Xa: Đội Hình Đối Thủ */}
        <div className="relative z-10 flex items-end justify-center gap-3 sm:gap-9 pt-1">
          {[0, 1, 2].map((slotIdx) => {
            const foe = enemyTeam.find((e) => e.slotIndex === slotIdx);
            return foe ? (
              renderSlot(foe, 'enemy', slotIdx)
            ) : (
              <div key={`e-pad-${slotIdx}`} className="w-24 sm:w-28" />
            );
          })}
        </div>

        {/* Hàng Gần: Đội Hình Của Bạn */}
        <div className="relative z-10 flex items-end justify-center gap-3 sm:gap-10 pb-1">
          {[0, 1, 2].map((slotIdx) => {
            const ally = playerTeam.find((p) => p.slotIndex === slotIdx);
            return renderSlot(ally, 'player', slotIdx);
          })}
        </div>

        {/* =============================================================== */}
        {/* HIỆU ỨNG ĐẶC BIỆT ĐẠI CHIÊU (ULTI) & SÁT CHIÊU HỢP KÍCH (COMBO) */}
        {/* =============================================================== */}
        {activeVfx && vfxStyle && (
          <div
            className={`absolute inset-0 z-30 pointer-events-none flex flex-col items-center justify-center bg-gradient-to-r ${vfxStyle.bg} backdrop-blur-[2px] animate-pulse`}
          >
            {/* Hiệu ứng tia sét / vòng sáng nguyên tố */}
            <svg
              viewBox="0 0 600 320"
              className="absolute inset-0 w-full h-full opacity-80"
              preserveAspectRatio="none"
            >
              {activeVfx.theme === 'lightning' && (
                <>
                  <polyline
                    points="160,0 130,90 175,110 120,240"
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth="5"
                  />
                  <polyline
                    points="440,0 470,85 425,115 480,250"
                    fill="none"
                    stroke="#c084fc"
                    strokeWidth="5"
                  />
                </>
              )}
              {activeVfx.theme === 'blade' && (
                <>
                  <path
                    d="M40 260 Q300 40 560 70"
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M60 70 Q300 260 540 250"
                    fill="none"
                    stroke="#fda4af"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </>
              )}
              {(activeVfx.theme === 'fire' ||
                activeVfx.theme === 'blood' ||
                activeVfx.theme === 'ice' ||
                activeVfx.theme === 'time') && (
                <>
                  <circle
                    cx="300"
                    cy="160"
                    r="115"
                    fill="none"
                    stroke={vfxStyle.glow}
                    strokeWidth="6"
                    strokeDasharray="16 10"
                  />
                  <circle
                    cx="300"
                    cy="160"
                    r="155"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2"
                    opacity="0.45"
                  />
                </>
              )}
            </svg>

            {/* Cắt cảnh Chân Dung + Tên Chiêu */}
            <div
              className={`relative z-10 px-6 py-3.5 rounded-2xl bg-black/80 border-2 ${vfxStyle.border} shadow-2xl flex flex-col items-center text-center max-w-lg`}
              style={{ boxShadow: `0 0 40px ${vfxStyle.glow}` }}
            >
              <div className="flex items-center justify-center -space-x-3 mb-2">
                {activeVfx.portraits.map((p, idx) => (
                  <div
                    key={idx}
                    className={`w-14 h-14 rounded-full overflow-hidden border-2 ${vfxStyle.border} bg-black shadow-lg`}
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
              <span className="text-[10px] uppercase tracking-[0.22em] font-extrabold text-amber-300">
                {activeVfx.subtitle}
              </span>
              <span className={`text-xl sm:text-2xl font-black tracking-wide mt-0.5 ${vfxStyle.text}`}>
                {activeVfx.kind === 'combo' ? '🔥 ' : '⚡ '}
                {activeVfx.title.toUpperCase()}
              </span>
            </div>
          </div>
        )}

        {phase === 'won' && (
          <div className="absolute inset-0 z-30 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center text-center">
            <span className="text-2xl sm:text-3xl font-black text-amber-300">
              {victoryTitle || `🏆 PHÁ ẢI ${boss.stageNumber} THÀNH CÔNG!`}
            </span>
            <span className="text-xs text-emerald-300 mt-1">
              {victorySubtitle || 'Đang mở khóa Quyển Trục Cốt Truyện...'}
            </span>
          </div>
        )}
        {phase === 'lost' && (
          <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-center px-4">
            <span className="text-2xl font-black text-rose-400">
              💀 ĐỘI HÌNH BẠI TRẬN TRƯỚC {boss.bossName.toUpperCase()}
            </span>
            <span className="text-xs text-slate-300 mt-1">
              Hãy Bế Quan Pomodoro, quay thêm {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} hoặc Tẩy Tủy để mạnh hơn!
            </span>
          </div>
        )}
      </div>

      {/* BẢNG CHI TIẾT NỘI TẠI + THANH SÁT CHIÊU HỢP KÍCH + 4 CHIÊU THỨC */}
      <div className="px-4 py-3 bg-[#07110f] border-t border-amber-500/25 space-y-2.5">
        {/* Thanh Sát Chiêu Hợp Kích (Combo Move) khi có >= 2 đơn vị ra sân */}
        {teamCombo && (
          <div className="rounded-xl bg-gradient-to-r from-rose-950/60 via-amber-950/45 to-purple-950/60 border border-amber-400/45 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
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
              <div className="w-24">
                <div className="flex justify-between text-[9px] font-mono text-amber-300 mb-0.5">
                  <span>Hợp Kích</span>
                  <span>{comboGauge}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black border border-amber-500/40 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-200 transition-all duration-300"
                    style={{ width: `${comboGauge}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={
                  comboGauge < 100 || turnSide !== 'player' || isAnimating || phase !== 'fighting'
                }
                onClick={executeTeamCombo}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition flex items-center gap-1 ${
                  comboGauge >= 100
                    ? 'bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-300 text-slate-950 shadow-lg shadow-amber-500/40 animate-pulse cursor-pointer'
                    : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                THI TRIỂN
              </button>
            </div>
          </div>
        )}

        {/* Thanh Nội Tại của đơn vị đang tới lượt */}
        {currentActor && (
          <div className="rounded-xl bg-amber-950/25 border border-amber-500/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2">
              <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="font-extrabold text-amber-200">
                Nội Tại [{currentActor.kit.passiveName}]:
              </span>
              <span className="text-amber-100/85">{currentActor.kit.passiveDesc}</span>
            </div>
            <span className="font-mono text-[10px] text-cyan-300">
              {currentActor.name} • ATK {currentActor.atk} • DEF {currentActor.def}
            </span>
          </div>
        )}

        {/* 4 Nút Chiêu Thức chuẩn Pokémon */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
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
              currentActor.rage < 35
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
              turnSide !== 'player' ||
              isAnimating ||
              phase !== 'fighting' ||
              !currentActor ||
              currentActor.rage < 100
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
    </div>
  );
};
