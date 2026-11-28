import React, { useState, useEffect, useRef } from 'react';
import { PlayerProfile } from '../types';
import { StoryBoss } from '../data/storyEngine';
import { getPetArt, getGuArt } from '../utils/petAssets';
import { Swords, Flame, Shield, Zap, Bot } from 'lucide-react';
import confetti from 'canvas-confetti';

interface StoryBossDuelProps {
  profile: PlayerProfile;
  boss: StoryBoss;
  onVictory: () => void;
  onDefeat: () => void;
}

export const StoryBossDuel: React.FC<StoryBossDuelProps> = ({
  profile,
  boss,
  onVictory,
  onDefeat,
}) => {
  const isNguThu = profile.faction === 'NguThu';
  const mainPet = profile.active_pets[0];
  const mainGu = profile.active_gus[0];

  // Chỉ số người chơi lấy thực tế từ cảnh giới + Linh Thú / Cổ Trùng (phải tu luyện mới mạnh lên!)
  const realmBonus = profile.total_focus_minutes * 2 + profile.focus_sessions_completed * 12;
  const pMaxHp = isNguThu
    ? 200 + profile.active_pets.reduce((s, p) => s + p.max_hp, 0) + realmBonus
    : 220 + profile.active_gus.reduce((s, g) => s + g.hp_bonus, 0) + realmBonus;
  const pAtk = isNguThu
    ? 22 + profile.active_pets.reduce((s, p) => s + p.atk, 0) + Math.floor(realmBonus * 0.25)
    : 25 + profile.active_gus.reduce((s, g) => s + g.atk_bonus, 0) + Math.floor(realmBonus * 0.25);
  const pDef = isNguThu
    ? 10 + profile.active_pets.reduce((s, p) => s + p.def, 0)
    : 10 + profile.active_gus.reduce((s, g) => s + g.def_bonus, 0);

  const playerUnitName = isNguThu
    ? mainPet?.name || 'Linh Thú Hộ Pháp'
    : mainGu?.name || 'Cổ Trùng Bản Mệnh';
  const playerSkillName = isNguThu
    ? mainPet?.skill_name || 'Linh Khí Trảo'
    : mainGu?.skill_name || 'Nguyệt Quang Trảm';

  const playerArt = isNguThu ? getPetArt(playerUnitName) : getGuArt(playerUnitName);
  const bossArt = boss.faction === 'NguThu' ? getPetArt(boss.unitName) : getGuArt(boss.unitName);

  const [pHp, setPHp] = useState(pMaxHp);
  const [pRage, setPRage] = useState(25);
  const [pShield, setPShield] = useState(false);

  const [bHp, setBHp] = useState(boss.maxHp);
  const [bRage, setBRage] = useState(20);

  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [autoBattle, setAutoBattle] = useState(false);

  const [pAnim, setPAnim] = useState<'idle' | 'attack' | 'hit'>('idle');
  const [bAnim, setBAnim] = useState<'idle' | 'attack' | 'hit'>('idle');
  const [burstSide, setBurstSide] = useState<'player' | 'boss' | null>(null);
  const [popups, setPopups] = useState<Array<{ id: number; side: 'player' | 'boss'; text: string; color: string }>>([]);
  const [battleMsg, setBattleMsg] = useState<string>(`"${boss.taunt}"`);

  const idRef = useRef(1);

  const spawnPopup = (side: 'player' | 'boss', text: string, color: string) => {
    const id = idRef.current++;
    setPopups((prev) => [...prev, { id, side, text, color }]);
    setTimeout(() => setPopups((prev) => prev.filter((p) => p.id !== id)), 1000);
  };

  const handleAction = (action: 'basic' | 'skill' | 'defend' | 'ultimate') => {
    if (!isPlayerTurn || isAnimating || pHp <= 0 || bHp <= 0) return;
    if (action === 'skill' && pRage < 50) return;
    if (action === 'ultimate' && pRage < 100) return;

    setIsAnimating(true);

    if (action === 'defend') {
      const heal = Math.round(pMaxHp * 0.16);
      setPHp((h) => Math.min(pMaxHp, h + heal));
      setPRage((r) => Math.min(100, r + 25));
      setPShield(true);
      spawnPopup('player', `🛡️ +${heal} HP`, 'text-emerald-300');
      setBattleMsg(`🛡️ [${playerUnitName}] vận Hộ Thể Pháp Thuẫn (+${heal} HP, giảm 50% sát thương)!`);
      setTimeout(() => {
        setIsPlayerTurn(false);
        setIsAnimating(false);
      }, 600);
      return;
    }

    setPAnim('attack');
    const mult = action === 'ultimate' ? 2.3 : action === 'skill' ? 1.65 : 1.0;
    const isCrit = Math.random() < (action === 'ultimate' ? 0.45 : 0.2);
    let dmg = Math.max(10, Math.round((pAtk * mult - boss.def * 0.38) * (0.9 + Math.random() * 0.2)));
    if (isCrit) dmg = Math.round(dmg * 1.4);

    setTimeout(() => {
      setBAnim('hit');
      if (action === 'skill' || action === 'ultimate') setBurstSide('boss');
      spawnPopup(
        'boss',
        `-${dmg}${isCrit ? ' ⚡!' : ''}`,
        action === 'ultimate' ? 'text-amber-300 text-xl' : 'text-rose-400 text-base'
      );

      const nextBossHp = Math.max(0, bHp - dmg);
      setBHp(nextBossHp);
      setPShield(false);
      setPRage((r) =>
        action === 'ultimate' ? 0 : action === 'skill' ? Math.max(0, r - 50) : Math.min(100, r + 30)
      );
      setBattleMsg(`⚔️ [${playerUnitName}] gây ${dmg} sát thương lên [${boss.bossName}]!`);

      setTimeout(() => {
        setPAnim('idle');
        setBAnim('idle');
        setBurstSide(null);
        setIsAnimating(false);

        if (nextBossHp <= 0) {
          confetti({ particleCount: 110, spread: 80, origin: { y: 0.5 } });
          onVictory();
        } else {
          setIsPlayerTurn(false);
        }
      }, 480);
    }, 220);
  };

  // Lượt Boss Thủ Ải phản công
  useEffect(() => {
    if (isPlayerTurn || isAnimating || pHp <= 0 || bHp <= 0) return;

    const t = setTimeout(() => {
      setIsAnimating(true);
      setBAnim('attack');

      const useUlt = bRage >= 100;
      const useSkill = !useUlt && bRage >= 50 && Math.random() < 0.65;
      const mult = useUlt ? 2.0 : useSkill ? 1.5 : 1.0;
      let dmg = Math.max(12, Math.round((boss.atk * mult - pDef * 0.35) * (0.9 + Math.random() * 0.2)));
      if (pShield) dmg = Math.round(dmg * 0.5);

      setTimeout(() => {
        setPAnim('hit');
        if (useUlt || useSkill) setBurstSide('player');
        spawnPopup(
          'player',
          `-${dmg}${pShield ? ' (Đỡ)' : ''}`,
          useUlt ? 'text-amber-300 text-xl' : 'text-rose-400 text-base'
        );

        const nextPHp = Math.max(0, pHp - dmg);
        setPHp(nextPHp);
        setPShield(false);
        setBRage((r) => (useUlt ? 0 : useSkill ? Math.max(0, r - 50) : Math.min(100, r + 35)));
        setBattleMsg(
          `💥 [${boss.bossName}] tung [${
            useUlt ? boss.ultimateName : useSkill ? boss.skillName : 'Trọng Kích'
          }] gây ${dmg} sát thương!`
        );

        setTimeout(() => {
          setBAnim('idle');
          setPAnim('idle');
          setBurstSide(null);
          setIsAnimating(false);

          if (nextPHp <= 0) {
            onDefeat();
          } else {
            setIsPlayerTurn(true);
          }
        }, 480);
      }, 220);
    }, 500);

    return () => clearTimeout(t);
  }, [isPlayerTurn, isAnimating, pHp, bHp, bRage, pShield, boss, pDef, onDefeat]);

  // Auto-battle
  useEffect(() => {
    if (!autoBattle || !isPlayerTurn || isAnimating || pHp <= 0 || bHp <= 0) return;
    const t = setTimeout(() => {
      if (pRage >= 100) handleAction('ultimate');
      else if (pRage >= 50) handleAction('skill');
      else if (pHp < pMaxHp * 0.35 && !pShield) handleAction('defend');
      else handleAction('basic');
    }, 450);
    return () => clearTimeout(t);
  }, [autoBattle, isPlayerTurn, isAnimating, pHp, bHp, pRage, pMaxHp, pShield]);

  return (
    <div className="rounded-2xl border-2 border-red-500/45 bg-gradient-to-b from-[#1a0b10] via-[#0c1110] to-[#070b0a] p-5 space-y-4 shadow-2xl">
      <div className="flex items-center justify-between border-b border-red-500/20 pb-2.5">
        <div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-rose-400">
            ⚔️ Thách Đấu Thủ Ải {boss.stageNumber} (Bắt Buộc Thắng Để Mở Lựa Chọn)
          </span>
          <p className="text-xs text-amber-200 mt-0.5">{battleMsg}</p>
        </div>
        <button
          onClick={() => setAutoBattle(!autoBattle)}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 transition ${
            autoBattle
              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
              : 'border-slate-700 bg-black/50 text-slate-300'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          {autoBattle ? 'Đang Tự Đánh' : 'Tự Đánh'}
        </button>
      </div>

      {/* Duel Fighters */}
      <div className="grid grid-cols-2 gap-6 py-4 items-center">
        {/* Player */}
        <div className="flex flex-col items-center relative">
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center">
            {popups
              .filter((p) => p.side === 'player')
              .map((p) => (
                <span key={p.id} className={`font-black animate-dmg-float ${p.color}`}>
                  {p.text}
                </span>
              ))}
          </div>
          <div className="relative">
            {burstSide === 'player' && (
              <div className="absolute -inset-4 rounded-full border-4 border-red-400 bg-red-500/30 animate-skill-burst pointer-events-none z-20" />
            )}
            <div
              className={`w-28 h-28 rounded-2xl overflow-hidden border-2 border-cyan-400 bg-black shadow-xl ${
                pAnim === 'attack'
                  ? 'animate-lunge-right'
                  : pAnim === 'hit'
                  ? 'animate-hit-shake'
                  : 'animate-pet-idle'
              }`}
            >
              <img
                src={playerArt.src}
                style={playerArt.filter ? { filter: playerArt.filter } : undefined}
                alt={playerUnitName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="w-full max-w-[200px] mt-3 space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="font-bold text-white truncate">{playerUnitName}</span>
              <span className="font-mono text-emerald-300">{pHp}/{pMaxHp}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all"
                style={{ width: `${Math.max(0, (pHp / pMaxHp) * 100)}%` }}
              />
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all"
                style={{ width: `${pRage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Boss */}
        <div className="flex flex-col items-center relative">
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center">
            {popups
              .filter((p) => p.side === 'boss')
              .map((p) => (
                <span key={p.id} className={`font-black animate-dmg-float ${p.color}`}>
                  {p.text}
                </span>
              ))}
          </div>
          <div className="relative">
            {burstSide === 'boss' && (
              <div className="absolute -inset-4 rounded-full border-4 border-amber-400 bg-cyan-500/30 animate-skill-burst pointer-events-none z-20" />
            )}
            <div
              className={`w-28 h-28 rounded-2xl overflow-hidden border-2 border-rose-500 bg-black shadow-xl ${
                bAnim === 'attack'
                  ? 'animate-lunge-left'
                  : bAnim === 'hit'
                  ? 'animate-hit-shake'
                  : 'animate-pet-idle'
              }`}
            >
              <img
                src={bossArt.src}
                style={bossArt.filter ? { filter: bossArt.filter } : undefined}
                alt={boss.bossName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="w-full max-w-[200px] mt-3 space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="font-bold text-rose-200 truncate">{boss.bossName}</span>
              <span className="font-mono text-rose-300">{bHp}/{boss.maxHp}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-orange-400 transition-all"
                style={{ width: `${Math.max(0, (bHp / boss.maxHp) * 100)}%` }}
              />
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 to-amber-400 transition-all"
                style={{ width: `${bRage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Skill Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          onClick={() => handleAction('basic')}
          disabled={!isPlayerTurn || isAnimating}
          className="py-2 px-3 rounded-xl border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-40 transition"
        >
          <Swords className="w-3.5 h-3.5" /> Công Kích
        </button>
        <button
          onClick={() => handleAction('skill')}
          disabled={!isPlayerTurn || isAnimating || pRage < 50}
          className="py-2 px-3 rounded-xl border border-purple-500/40 bg-purple-950/40 hover:bg-purple-900/60 text-purple-200 text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-40 transition"
          title={playerSkillName}
        >
          <Flame className="w-3.5 h-3.5" /> Tuyệt Kỹ (50)
        </button>
        <button
          onClick={() => handleAction('defend')}
          disabled={!isPlayerTurn || isAnimating}
          className="py-2 px-3 rounded-xl border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-40 transition"
        >
          <Shield className="w-3.5 h-3.5" /> Hộ Thuẫn
        </button>
        <button
          onClick={() => handleAction('ultimate')}
          disabled={!isPlayerTurn || isAnimating || pRage < 100}
          className="py-2 px-3 rounded-xl border border-amber-400 bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 text-xs font-extrabold flex items-center justify-center gap-1 disabled:opacity-35 transition"
        >
          <Zap className="w-3.5 h-3.5" /> Đại Chiêu (100)
        </button>
      </div>
    </div>
  );
};
