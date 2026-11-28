import React, { useState, useEffect, useRef } from 'react';
import { PlayerProfile } from '../types';
import { StoryBoss } from '../data/storyEngine';
import { getPetArt, getGuArt } from '../utils/petAssets';
import { Swords, Shield, Zap, Sparkles, Bot, Hand, ArrowLeft, Crosshair } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TopDownBossArenaProps {
  profile: PlayerProfile;
  boss: StoryBoss;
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
  isBoss?: boolean;
  skillName: string;
  ultName: string;
}

interface FloatingPopup {
  id: number;
  side: 'player' | 'enemy';
  slotIndex: number;
  text: string;
  color: string;
}

function buildPlayerTeam(profile: PlayerProfile): BattleUnit[] {
  const isNguThu = profile.faction === 'NguThu';
  const streakBonus = profile.current_streak_days * 8;
  const tuViAtkBonus = Math.floor(profile.tu_vi_exp / 45);

  if (!isNguThu) {
    // Cổ Sư: đưa tối đa 3 Cổ Trùng ra sân!
    const gus = profile.active_gus.slice(0, 3);
    if (gus.length === 0) {
      const art = getGuArt('Nguyệt Quang Cổ');
      return [
        {
          id: 'p-0',
          slotIndex: 0,
          name: 'Nguyệt Quang Cổ',
          subtitle: 'Nhất Chuyển',
          artSrc: art.src,
          artFilter: art.filter,
          hp: 190 + streakBonus,
          maxHp: 190 + streakBonus,
          shield: 0,
          atk: 34 + tuViAtkBonus,
          def: 12,
          rage: 30,
          skillName: 'Nguyệt Nhận Trảm',
          ultName: 'Huyết Nguyệt Cổ Trận',
        },
      ];
    }
    return gus.map((g, idx) => {
      const art = getGuArt(g.name);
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
        shield: 0,
        atk: Math.max(24, 18 + g.atk_bonus + tuViAtkBonus),
        def: Math.max(10, 6 + g.def_bonus),
        rage: 25,
        skillName: 'Cổ Quang Phá Giáp',
        ultName: `${g.name} Tuyệt Sát`,
      };
    });
  } else {
    // Tu Sĩ: đưa tối đa 3 Linh Thú ra sân!
    const pets = profile.active_pets.slice(0, 3);
    if (pets.length === 0) {
      const art = getPetArt('Hỏa Hồ');
      return [
        {
          id: 'p-0',
          slotIndex: 0,
          name: 'Hỏa Hồ Linh Thú',
          subtitle: 'Luyện Khí',
          artSrc: art.src,
          artFilter: art.filter,
          hp: 200 + streakBonus,
          maxHp: 200 + streakBonus,
          shield: 0,
          atk: 32 + tuViAtkBonus,
          def: 13,
          rage: 30,
          skillName: 'Hỏa Diễm Trảo',
          ultName: 'Cửu Vĩ Phần Thiên',
        },
      ];
    }
    return pets.map((p, idx) => {
      const art = getPetArt(p.species);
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
        shield: 0,
        atk: Math.max(24, p.atk + tuViAtkBonus),
        def: Math.max(10, p.def),
        rage: 25,
        skillName: 'Linh Khí Xung Kích',
        ultName: `${p.species} Thiên Phạt`,
      };
    });
  }
}

function buildEnemyTeam(boss: StoryBoss): BattleUnit[] {
  const bossArt =
    boss.faction === 'NguThu' ? getPetArt(boss.unitName) : getGuArt(boss.unitName);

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
    isBoss: true,
    skillName: boss.skillName,
    ultName: boss.ultimateName,
  };

  // Ải 1: 1 Boss trung tâm. Ải 2: Boss + 1 Hộ Vệ. Ải 3+: Boss + 2 Hộ Vệ (đánh 3v3!)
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
      skillName: 'Ám Ảnh Trảo',
      ultName: 'Ma Khí Bạo Phát',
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
      skillName: 'Huyết Nhận',
      ultName: 'Vạn Quỷ Phệ Tâm',
    });
  }

  return team;
}

export const TopDownBossArena: React.FC<TopDownBossArenaProps> = ({
  profile,
  boss,
  onVictory,
  onDefeat,
  onExit,
}) => {
  const isNguThu = profile.faction === 'NguThu';
  const [playerTeam, setPlayerTeam] = useState<BattleUnit[]>(() => buildPlayerTeam(profile));
  const [enemyTeam, setEnemyTeam] = useState<BattleUnit[]>(() => buildEnemyTeam(boss));

  const [turnSide, setTurnSide] = useState<'player' | 'enemy'>('player');
  const [turnNumber, setTurnNumber] = useState(1);
  const [activePlayerIdx, setActivePlayerIdx] = useState(0);
  const [actedPlayerIds, setActedPlayerIds] = useState<string[]>([]);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('e-1');

  const [isAnimating, setIsAnimating] = useState(false);
  const [attackingId, setAttackingId] = useState<string | null>(null);
  const [hitIds, setHitIds] = useState<string[]>([]);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [battleLog, setBattleLog] = useState<string>(
    `⚔️ Ải ${boss.stageNumber} khai chiến! Chọn chiêu thức cho đội hình của bạn!`
  );
  const [phase, setPhase] = useState<'fighting' | 'won' | 'lost'>('fighting');
  const [autoBattle, setAutoBattle] = useState(false);

  const popupCounterRef = useRef(1);

  const addPopup = (side: 'player' | 'enemy', slotIndex: number, text: string, color: string) => {
    const id = popupCounterRef.current++;
    setPopups((prev) => [...prev, { id, side, slotIndex, text, color }]);
    setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 900);
  };

  // Đảm bảo mục tiêu đang chọn còn sống
  useEffect(() => {
    const target = enemyTeam.find((e) => e.id === selectedTargetId && e.hp > 0);
    if (!target) {
      const firstAlive = enemyTeam.find((e) => e.hp > 0);
      if (firstAlive) setSelectedTargetId(firstAlive.id);
    }
  }, [enemyTeam, selectedTargetId]);

  // Đảm bảo activePlayerIdx trỏ vào 1 đơn vị còn sống chưa hành động
  const currentActor =
    playerTeam[activePlayerIdx] &&
    playerTeam[activePlayerIdx].hp > 0 &&
    !actedPlayerIds.includes(playerTeam[activePlayerIdx].id)
      ? playerTeam[activePlayerIdx]
      : playerTeam.find((u) => u.hp > 0 && !actedPlayerIds.includes(u.id)) ||
        playerTeam.find((u) => u.hp > 0);

  // Tự động chuyển sang lượt địch khi tất cả đơn vị sống của bạn đã hành động
  const finishPlayerUnitTurn = (
    actedId: string,
    nextPlayerTeam: BattleUnit[],
    nextEnemyTeam: BattleUnit[]
  ) => {
    if (nextEnemyTeam.every((e) => e.hp <= 0)) {
      setPhase('won');
      confetti({ particleCount: 150, spread: 95, origin: { y: 0.5 } });
      setBattleLog(`🏆 Đã quét sạch đội hình ${boss.bossName}! Khai mở Quyển Trục Cốt Truyện!`);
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

  // Thực hiện 1 chiêu thức của người chơi
  const executePlayerSkill = (skillType: 'basic' | 'skill' | 'guard' | 'ult') => {
    if (isAnimating || turnSide !== 'player' || phase !== 'fighting' || !currentActor) return;

    if (skillType === 'skill' && currentActor.rage < 35) return;
    if (skillType === 'ult' && currentActor.rage < 100) return;

    setIsAnimating(true);
    setAttackingId(currentActor.id);

    const nextPlayers = playerTeam.map((u) => ({ ...u }));
    const nextEnemies = enemyTeam.map((e) => ({ ...e }));
    const actor = nextPlayers.find((u) => u.id === currentActor.id)!;

    if (skillType === 'guard') {
      const shieldGain = Math.round(actor.maxHp * 0.28);
      const healGain = Math.round(actor.maxHp * 0.12);
      actor.shield += shieldGain;
      actor.hp = Math.min(actor.maxHp, actor.hp + healGain);
      actor.rage = Math.min(100, actor.rage + 30);

      addPopup('player', actor.slotIndex, `🛡️ +${shieldGain} • +${healGain} HP`, '#38bdf8');
      setBattleLog(`🛡️ ${actor.name} vận công Hộ Thuẫn (+${shieldGain} khiên, hồi ${healGain} HP)!`);
      setPlayerTeam(nextPlayers);

      setTimeout(() => {
        setAttackingId(null);
        finishPlayerUnitTurn(actor.id, nextPlayers, nextEnemies);
      }, 480);
      return;
    }

    const isAoe = skillType === 'ult';
    const targets = isAoe
      ? nextEnemies.filter((e) => e.hp > 0)
      : [
          nextEnemies.find((e) => e.id === selectedTargetId && e.hp > 0) ||
            nextEnemies.find((e) => e.hp > 0)!,
        ].filter(Boolean);

    const mult = skillType === 'ult' ? 2.15 : skillType === 'skill' ? 1.55 : 1.0;
    if (skillType === 'basic') actor.rage = Math.min(100, actor.rage + 35);
    if (skillType === 'skill') actor.rage = Math.max(0, actor.rage - 35);
    if (skillType === 'ult') actor.rage = 0;

    const hitList: string[] = [];
    let totalDealt = 0;

    targets.forEach((t) => {
      const isCrit = Math.random() < (skillType === 'ult' ? 0.35 : 0.18);
      const raw = actor.atk * mult * (isCrit ? 1.45 : 1.0) * (0.94 + Math.random() * 0.12);
      const dmg = Math.max(12, Math.round(raw - t.def * 0.35));
      t.hp = Math.max(0, t.hp - dmg);
      t.rage = Math.min(100, t.rage + 15);
      totalDealt += dmg;
      hitList.push(t.id);
      addPopup(
        'enemy',
        t.slotIndex,
        isCrit ? `💥 -${dmg}!` : `-${dmg}`,
        skillType === 'ult' ? '#fde047' : isCrit ? '#fb923c' : '#a5f3fc'
      );
    });

    const moveLabel =
      skillType === 'ult'
        ? `⚡ ${actor.ultName}`
        : skillType === 'skill'
        ? `✨ ${actor.skillName}`
        : '⚔️ Công Kích';

    setBattleLog(
      `${actor.name} tung [${moveLabel}] gây tổng ${totalDealt} sát thương${isAoe ? ' toàn sân' : ''}!`
    );
    setHitIds(hitList);
    setPlayerTeam(nextPlayers);
    setEnemyTeam(nextEnemies);

    setTimeout(() => {
      setAttackingId(null);
      setHitIds([]);
      finishPlayerUnitTurn(actor.id, nextPlayers, nextEnemies);
    }, 560);
  };

  // Lượt hành động của phe Boss
  useEffect(() => {
    if (turnSide !== 'enemy' || phase !== 'fighting') return;

    let cancelled = false;
    setIsAnimating(true);

    const runEnemyTurns = async () => {
      let curPlayers = playerTeam.map((u) => ({ ...u }));
      let curEnemies = enemyTeam.map((e) => ({ ...e }));

      const aliveEnemies = curEnemies.filter((e) => e.hp > 0);
      for (const foe of aliveEnemies) {
        if (cancelled) return;
        const alivePlayers = curPlayers.filter((p) => p.hp > 0);
        if (alivePlayers.length === 0) break;

        await new Promise((r) => setTimeout(r, 420));
        if (cancelled) return;

        setAttackingId(foe.id);
        const useUlt = foe.rage >= 100;
        const useSkill = !useUlt && foe.rage >= 50 && Math.random() < 0.55;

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
          let dmg = Math.max(10, Math.round(raw - pt.def * 0.35));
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
        });

        setHitIds(hitList);
        setPlayerTeam([...curPlayers]);
        setEnemyTeam([...curEnemies]);
        setBattleLog(
          `🔥 ${foe.name} tung [${useUlt ? foe.ultName : useSkill ? foe.skillName : 'Ma Kích'}]!`
        );

        await new Promise((r) => setTimeout(r, 500));
        if (cancelled) return;
        setAttackingId(null);
        setHitIds([]);
      }

      if (cancelled) return;

      if (curPlayers.every((p) => p.hp <= 0)) {
        setPhase('lost');
        setBattleLog(`💀 Toàn đội đã bại trận trước ${boss.bossName}! Hãy tu luyện thêm!`);
        setIsAnimating(false);
        setTimeout(onDefeat, 1100);
        return;
      }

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

  // Chế độ Tự Động Đánh (Auto-Battle)
  useEffect(() => {
    if (!autoBattle || turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor) {
      return;
    }
    const timer = setTimeout(() => {
      if (currentActor.rage >= 100) executePlayerSkill('ult');
      else if (currentActor.hp < currentActor.maxHp * 0.38 && currentActor.shield === 0)
        executePlayerSkill('guard');
      else if (currentActor.rage >= 35) executePlayerSkill('skill');
      else executePlayerSkill('basic');
    }, 450);
    return () => clearTimeout(timer);
  }, [autoBattle, turnSide, isAnimating, phase, currentActor, actedPlayerIds]);

  const renderSlot = (unit: BattleUnit | undefined, side: 'player' | 'enemy', slotIdx: number) => {
    const slotLabels = ['Tiền Phong', 'Trung Quân', 'Hậu Vệ'];
    const slotPopups = popups.filter((p) => p.side === side && p.slotIndex === slotIdx);

    if (!unit) {
      return (
        <div
          key={`${side}-empty-${slotIdx}`}
          className="flex flex-col items-center justify-center w-32 h-32 rounded-full border border-dashed border-amber-500/20 bg-black/25 text-center p-2"
        >
          <span className="text-[10px] text-slate-500 font-semibold">{slotLabels[slotIdx]}</span>
          {side === 'player' && (
            <span className="text-[9px] text-slate-600 mt-0.5">
              Trống (Quay Tụ Bảo Bồn)
            </span>
          )}
        </div>
      );
    }

    const isDead = unit.hp <= 0;
    const isAttacking = attackingId === unit.id;
    const isHit = hitIds.includes(unit.id);
    const isSelectedActor = side === 'player' && currentActor?.id === unit.id && turnSide === 'player' && !isDead;
    const isActed = side === 'player' && actedPlayerIds.includes(unit.id);
    const isSelectedTarget = side === 'enemy' && selectedTargetId === unit.id && !isDead;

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
        className={`relative flex flex-col items-center transition-all duration-300 select-none ${
          isDead ? 'opacity-25 grayscale scale-90' : 'cursor-pointer'
        } ${
          isAttacking
            ? side === 'player'
              ? '-translate-y-7 scale-110 z-20'
              : 'translate-y-7 scale-110 z-20'
            : ''
        } ${isHit ? 'animate-pulse brightness-150' : ''}`}
      >
        {/* Floating damage popups */}
        {slotPopups.map((pop) => (
          <div
            key={pop.id}
            className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 font-black text-sm whitespace-nowrap drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] animate-bounce pointer-events-none"
            style={{ color: pop.color }}
          >
            {pop.text}
          </div>
        ))}

        {/* Target / Active Indicator */}
        {isSelectedTarget && (
          <div className="absolute -top-5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600/90 text-white text-[9px] font-extrabold shadow animate-bounce">
            <Crosshair className="w-2.5 h-2.5" /> MỤC TIÊU
          </div>
        )}
        {isSelectedActor && (
          <div className="absolute -top-5 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black shadow">
            ★ TỚI LƯỢT
          </div>
        )}

        {/* Top-Down Circular Battle Token */}
        <div
          className={`relative rounded-full p-1 transition-all ${
            unit.isBoss ? 'w-24 h-24' : 'w-20 h-20'
          } ${
            isSelectedActor
              ? 'ring-3 ring-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.6)]'
              : isSelectedTarget
              ? 'ring-3 ring-rose-400 shadow-[0_0_25px_rgba(244,63,94,0.6)]'
              : side === 'player'
              ? 'ring-2 ring-cyan-400/60 shadow-lg shadow-cyan-950/60'
              : 'ring-2 ring-rose-500/60 shadow-lg shadow-rose-950/60'
          } ${isActed && !isDead ? 'opacity-65' : ''}`}
        >
          {/* Ground shadow */}
          <div className="absolute -bottom-2 inset-x-3 h-3 rounded-full bg-black/65 blur-xs -z-10" />

          {/* Shield Ring */}
          {unit.shield > 0 && !isDead && (
            <div className="absolute -inset-1.5 rounded-full border-2 border-cyan-300/80 animate-pulse pointer-events-none" />
          )}

          <div className="w-full h-full rounded-full overflow-hidden bg-black border border-white/15">
            <img
              src={unit.artSrc}
              alt={unit.name}
              className="w-full h-full object-cover"
              style={{ filter: unit.artFilter }}
            />
          </div>
        </div>

        {/* Name & HP / Rage Bars */}
        <div className="mt-2 w-32 text-center bg-black/75 border border-amber-500/20 rounded-lg px-2 py-1 backdrop-blur-sm">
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
          {/* Rage bar */}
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

  return (
    <div className="rounded-2xl border border-amber-500/40 bg-[#050c0b] overflow-hidden shadow-2xl">
      {/* Top Arena Header */}
      <div className="px-4 py-2.5 bg-gradient-to-r from-red-950/75 via-[#0f1413] to-black border-b border-amber-500/25 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExit}
            className="p-1.5 rounded-lg bg-black/50 hover:bg-slate-800 border border-slate-700 text-slate-300"
            title="Rút lui về bản đồ ải"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-600/30 border border-rose-400/50 text-rose-200 font-bold">
                ẢI {boss.stageNumber} • LƯỢT {turnNumber}
              </span>
              <span className="text-xs font-extrabold text-amber-100">
                {turnSide === 'player' ? '⚡ Lượt Đội Hình Của Bạn' : '🔥 Lượt Phe Boss Thủ Ải'}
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

      {/* ================================================================= */}
      {/* TOP-DOWN TACTICAL BATTLEFIELD (3v3 TRẬN PHÁP BÁT QUÁI)            */}
      {/* ================================================================= */}
      <div className="relative px-4 py-6 min-h-[370px] flex flex-col justify-between gap-8 overflow-hidden bg-[radial-gradient(ellipse_at_center,_#102621_0%,_#071412_60%,_#040908_100%)]">
        {/* Top-Down Bagua Court Markings */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-72 h-72 rounded-full border border-amber-500/15" />
          <div className="absolute w-96 h-96 rounded-full border border-dashed border-amber-500/10" />
          <div className="absolute inset-x-8 top-1/2 h-px bg-gradient-to-r from-transparent via-amber-500/25 to-transparent" />
        </div>

        {/* Hàng Trên: Phe Boss Thủ Ải (Tối đa 3 vị trí) */}
        <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-10 pt-2">
          {[0, 1, 2].map((slotIdx) => {
            const foe = enemyTeam.find((e) => e.slotIndex === slotIdx);
            return foe ? renderSlot(foe, 'enemy', slotIdx) : <div key={`e-pad-${slotIdx}`} className="w-24 sm:w-32" />;
          })}
        </div>

        {/* Hàng Dưới: Đội Hình Của Bạn (Đưa tối đa 3 Cổ Trùng / Linh Thú ra sân!) */}
        <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-10 pb-1">
          {[0, 1, 2].map((slotIdx) => {
            const ally = playerTeam.find((p) => p.slotIndex === slotIdx);
            return renderSlot(ally, 'player', slotIdx);
          })}
        </div>

        {/* Overlay Thắng / Thua */}
        {phase === 'won' && (
          <div className="absolute inset-0 z-30 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center text-center">
            <span className="text-2xl sm:text-3xl font-black text-amber-300">
              🏆 PHÁ ẢI {boss.stageNumber} THÀNH CÔNG!
            </span>
            <span className="text-xs text-emerald-300 mt-1">
              Đang mở khóa Quyển Trục Cốt Truyện...
            </span>
          </div>
        )}
        {phase === 'lost' && (
          <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-center px-4">
            <span className="text-2xl font-black text-rose-400">
              💀 ĐỘI HÌNH BẠI TRẬN TRƯỚC {boss.bossName.toUpperCase()}
            </span>
            <span className="text-xs text-slate-300 mt-1">
              Hãy Bế Quan Pomodoro, quay thêm {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} (đủ 3 con ra sân) hoặc Tẩy Tủy!
            </span>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* BẢNG 4 CHIÊU THỨC KIỂU POKÉMON CHO ĐƠN VỊ ĐANG TỚI LƯỢT           */}
      {/* ================================================================= */}
      <div className="px-4 py-3 bg-[#07110f] border-t border-amber-500/25 space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-amber-200">
            {currentActor
              ? `Đang điều khiển: ${currentActor.name} (${currentActor.subtitle}) • ⚡ Nộ ${currentActor.rage}%`
              : 'Đang chờ lượt...'}
          </span>
          <span className="text-slate-400">
            Đội hình ra sân: <strong className="text-cyan-300">{playerTeam.length}/3</strong>{' '}
            {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} • Bấm vào địch để đổi mục tiêu
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            disabled={turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor}
            onClick={() => executePlayerSkill('basic')}
            className="p-2.5 rounded-xl border border-cyan-500/50 bg-cyan-950/60 hover:bg-cyan-900/70 disabled:opacity-40 text-left transition"
          >
            <div className="text-xs font-extrabold text-cyan-200 flex items-center gap-1.5">
              <Swords className="w-3.5 h-3.5" /> Công Kích
            </div>
            <div className="text-[10px] text-cyan-300/80 mt-0.5">100% ATK • +35 Nộ</div>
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
            className="p-2.5 rounded-xl border border-purple-500/50 bg-purple-950/60 hover:bg-purple-900/70 disabled:opacity-40 text-left transition"
          >
            <div className="text-xs font-extrabold text-purple-200 flex items-center gap-1.5 truncate">
              <Sparkles className="w-3.5 h-3.5 shrink-0" /> {currentActor?.skillName || 'Tuyệt Kỹ'}
            </div>
            <div className="text-[10px] text-purple-300/80 mt-0.5">155% ATK • Tốn 35 Nộ</div>
          </button>

          <button
            type="button"
            disabled={turnSide !== 'player' || isAnimating || phase !== 'fighting' || !currentActor}
            onClick={() => executePlayerSkill('guard')}
            className="p-2.5 rounded-xl border border-emerald-500/50 bg-emerald-950/60 hover:bg-emerald-900/70 disabled:opacity-40 text-left transition"
          >
            <div className="text-xs font-extrabold text-emerald-200 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" /> Hộ Thuẫn
            </div>
            <div className="text-[10px] text-emerald-300/80 mt-0.5">+Khiên & Hồi HP • +30 Nộ</div>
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
            className="p-2.5 rounded-xl border border-amber-400/70 bg-gradient-to-r from-amber-950/80 to-rose-950/80 hover:brightness-115 disabled:opacity-40 text-left transition"
          >
            <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5 truncate">
              <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />{' '}
              {currentActor?.ultName || 'Đại Chiêu'}
            </div>
            <div className="text-[10px] text-amber-300/85 mt-0.5">215% AoE Toàn Sân • 100 Nộ</div>
          </button>
        </div>
      </div>
    </div>
  );
};
