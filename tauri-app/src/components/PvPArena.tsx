import React, { useState, useEffect, useRef } from 'react';
import { PlayerProfile, Faction } from '../types';
import { getPetArt, getGuArt, getSanctuaryBg } from '../utils/petAssets';
import {
  Swords,
  Shield,
  Zap,
  Flame,
  Trophy,
  Skull,
  RefreshCw,
  Bot,
  Sparkles,
  ArrowLeftRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PvPArenaProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

interface FighterUnit {
  name: string;
  ownerName: string;
  faction: Faction;
  artSrc: string;
  artFilter?: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  rage: number; // 0 -> 100
  shielded: boolean;
  skillName: string;
  ultimateName: string;
}

interface FloatingPopup {
  id: number;
  side: 'player' | 'enemy';
  text: string;
  color: string;
}

interface TurnLog {
  id: number;
  round: number;
  text: string;
  isPlayer: boolean;
}

const RIVAL_PRESETS: Array<{
  ownerName: string;
  faction: Faction;
  realm: string;
  unitName: string;
  skillName: string;
  ultimateName: string;
  hpMult: number;
  atkMult: number;
}> = [
  {
    ownerName: 'Bạch Ngưng Băng',
    faction: 'CoSu',
    realm: 'Tam Chuyển Cổ Sư',
    unitName: 'Băng Phách Tiên Cốt Cổ',
    skillName: 'Băng Tinh Trảm',
    ultimateName: 'SÁT CHIÊU: Bắc Minh Băng Phong',
    hpMult: 1.0,
    atkMult: 1.0,
  },
  {
    ownerName: 'Tiêu Viêm (Viêm Đế)',
    faction: 'NguThu',
    realm: 'Trúc Cơ Hậu Kỳ',
    unitName: 'Chu Tước Thánh Điểu',
    skillName: 'Dị Hỏa Phần Thiên',
    ultimateName: 'TUYỆT KỸ: Phật Nộ Hỏa Liên',
    hpMult: 1.05,
    atkMult: 1.08,
  },
  {
    ownerName: 'Hàn Lập (Hàn Thỏ Đế)',
    faction: 'NguThu',
    realm: 'Trúc Cơ Trung Kỳ',
    unitName: 'Thái Cổ Thanh Long',
    skillName: 'Thanh Trúc Phong Vân Kiếm',
    ultimateName: 'TUYỆT KỸ: Cửu Thiên Lôi Trận',
    hpMult: 1.1,
    atkMult: 0.96,
  },
  {
    ownerName: 'Cổ Nguyệt Phương Chính',
    faction: 'CoSu',
    realm: 'Nhị Chuyển Đỉnh Phong',
    unitName: 'Nguyệt Mang Cổ',
    skillName: 'Nguyệt Nhận Liên Kích',
    ultimateName: 'SÁT CHIÊU: Huyết Nguyệt Trảm',
    hpMult: 0.92,
    atkMult: 0.95,
  },
];

export const PvPArena: React.FC<PvPArenaProps> = ({ profile, setProfile, addToast }) => {
  const [phase, setPhase] = useState<'lobby' | 'battle' | 'ended'>('lobby');
  const [round, setRound] = useState<number>(1);
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean>(true);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [autoBattle, setAutoBattle] = useState<boolean>(false);

  const [playerUnit, setPlayerUnit] = useState<FighterUnit | null>(null);
  const [enemyUnit, setEnemyUnit] = useState<FighterUnit | null>(null);
  const [activePetIdx, setActivePetIdx] = useState<number>(0);

  const [playerAnim, setPlayerAnim] = useState<'idle' | 'attack' | 'hit'>('idle');
  const [enemyAnim, setEnemyAnim] = useState<'idle' | 'attack' | 'hit'>('idle');
  const [skillBurstSide, setSkillBurstSide] = useState<'player' | 'enemy' | null>(null);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [logs, setLogs] = useState<TurnLog[]>([]);
  const [winner, setWinner] = useState<'player' | 'enemy' | null>(null);

  const popupCounterRef = useRef<number>(1);

  const spawnPopup = (side: 'player' | 'enemy', text: string, color: string) => {
    const id = popupCounterRef.current++;
    setPopups((prev) => [...prev, { id, side, text, color }]);
    setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1050);
  };

  const pushLog = (text: string, isPlayer: boolean) => {
    const id = popupCounterRef.current++;
    setLogs((prev) => [{ id, round, text, isPlayer }, ...prev].slice(0, 12));
  };

  // Tạo FighterUnit từ Pet hoặc Cổ của người chơi
  const buildPlayerUnit = (petIdx = 0): FighterUnit => {
    if (profile.faction === 'NguThu' && profile.active_pets.length > 0) {
      const pet = profile.active_pets[petIdx] || profile.active_pets[0];
      const art = getPetArt(pet.name);
      const maxHp = 220 + pet.max_hp;
      return {
        name: pet.name,
        ownerName: profile.username,
        faction: 'NguThu',
        artSrc: art.src,
        artFilter: art.filter,
        hp: maxHp,
        maxHp,
        atk: 26 + pet.atk,
        def: 12 + pet.def,
        rage: 25,
        shielded: false,
        skillName: pet.skill_name,
        ultimateName: `Vạn Thú Hợp Kích: ${pet.skill_name}`,
      };
    } else if (profile.faction === 'CoSu' && profile.active_gus.length > 0) {
      const mainGu = profile.active_gus[0];
      const art = getGuArt(mainGu.name);
      const totalGuHp = profile.active_gus.reduce((s, g) => s + g.hp_bonus, 0);
      const totalGuAtk = profile.active_gus.reduce((s, g) => s + g.atk_bonus, 0);
      const totalGuDef = profile.active_gus.reduce((s, g) => s + g.def_bonus, 0);
      const maxHp = 240 + totalGuHp;
      return {
        name: mainGu.name,
        ownerName: profile.username,
        faction: 'CoSu',
        artSrc: art.src,
        artFilter: art.filter,
        hp: maxHp,
        maxHp,
        atk: 28 + Math.floor(totalGuAtk * 0.85),
        def: 10 + Math.floor(totalGuDef * 0.75),
        rage: 30,
        shielded: false,
        skillName: mainGu.skill_name,
        ultimateName: 'SÁT CHIÊU: Quang Âm Nguyệt Lạc',
      };
    }

    const fallbackArt = getPetArt('Tiểu Hỏa Hồ');
    return {
      name: 'Linh Thú Hộ Pháp',
      ownerName: profile.username,
      faction: profile.faction,
      artSrc: fallbackArt.src,
      hp: 320,
      maxHp: 320,
      atk: 55,
      def: 24,
      rage: 25,
      shielded: false,
      skillName: 'Linh Khí Xung Kích',
      ultimateName: 'Thiên Địa Hợp Nhất',
    };
  };

  // Bắt đầu trận đánh theo lượt với đối thủ
  const startBattle = (presetIndex?: number) => {
    const pUnit = buildPlayerUnit(0);
    const rival =
      presetIndex !== undefined
        ? RIVAL_PRESETS[presetIndex]
        : RIVAL_PRESETS[Math.floor(Math.random() * RIVAL_PRESETS.length)];

    const enemyArt =
      rival.faction === 'NguThu' ? getPetArt(rival.unitName) : getGuArt(rival.unitName);

    const enemyMaxHp = Math.round(pUnit.maxHp * rival.hpMult);
    const enemyAtk = Math.round(pUnit.atk * rival.atkMult);

    const eUnit: FighterUnit = {
      name: rival.unitName,
      ownerName: rival.ownerName,
      faction: rival.faction,
      artSrc: enemyArt.src,
      artFilter: enemyArt.filter,
      hp: enemyMaxHp,
      maxHp: enemyMaxHp,
      atk: enemyAtk,
      def: Math.round(pUnit.def * 0.9),
      rage: 20,
      shielded: false,
      skillName: rival.skillName,
      ultimateName: rival.ultimateName,
    };

    setActivePetIdx(0);
    setPlayerUnit(pUnit);
    setEnemyUnit(eUnit);
    setRound(1);
    setIsPlayerTurn(true);
    setIsAnimating(false);
    setWinner(null);
    setAutoBattle(false);
    setLogs([
      {
        id: popupCounterRef.current++,
        round: 1,
        text: `⚔️ Trận đấu bắt đầu! [${pUnit.name}] đối đầu [${eUnit.name}] của ${eUnit.ownerName}!`,
        isPlayer: true,
      },
    ]);
    setPhase('battle');
  };

  // Kết thúc trận đấu & trao thưởng
  const finishBattle = (didWin: boolean) => {
    setWinner(didWin ? 'player' : 'enemy');
    setPhase('ended');
    setAutoBattle(false);

    if (didWin) {
      confetti({ particleCount: 140, spread: 85, origin: { y: 0.5 } });
      setProfile((prev) => ({
        ...prev,
        elo_rating: prev.elo_rating + 25,
        win_count: prev.win_count + 1,
        tu_vi_exp: prev.tu_vi_exp + 30,
        inventory: {
          ...prev.inventory,
          linh_thach: prev.inventory.linh_thach + 50,
          nguyen_thach: prev.inventory.nguyen_thach + 50,
        },
      }));
      addToast('🏆 CHIẾN THẮNG LÔI ĐÀI! +25 ELO, +50 Linh/Nguyên Thạch & +30 Tu Vi EXP!');
    } else {
      setProfile((prev) => ({
        ...prev,
        elo_rating: Math.max(100, prev.elo_rating - 15),
        loss_count: prev.loss_count + 1,
      }));
      addToast('💀 BẠI TRẬN! Hãy bế quan học bài nâng cao tu vi và quay lại phục thù!');
    }
  };

  // Xử lý hành động của Người Chơi
  const handlePlayerAction = (action: 'basic' | 'skill' | 'defend' | 'ultimate') => {
    if (!playerUnit || !enemyUnit || !isPlayerTurn || isAnimating || phase !== 'battle') return;

    if (action === 'skill' && playerUnit.rage < 50) return;
    if (action === 'ultimate' && playerUnit.rage < 100) return;

    setIsAnimating(true);

    if (action === 'defend') {
      const healAmt = Math.round(playerUnit.maxHp * 0.16);
      setPlayerUnit((prev) =>
        prev
          ? {
              ...prev,
              hp: Math.min(prev.maxHp, prev.hp + healAmt),
              rage: Math.min(100, prev.rage + 25),
              shielded: true,
            }
          : null
      );
      spawnPopup('player', `🛡️ HỘ THUẪN +${healAmt} HP`, 'text-emerald-300');
      pushLog(`🛡️ [${playerUnit.name}] vận Hộ Thể Pháp Thuẫn (+${healAmt} HP, giảm 50% sát thương)!`, true);

      setTimeout(() => {
        setIsPlayerTurn(false);
        setIsAnimating(false);
      }, 650);
      return;
    }

    // Tấn công: basic / skill / ultimate
    setPlayerAnim('attack');
    const mult = action === 'ultimate' ? 2.35 : action === 'skill' ? 1.65 : 1.0;
    const isCrit = Math.random() < (action === 'ultimate' ? 0.45 : 0.22);
    const variance = 0.9 + Math.random() * 0.2;
    let rawDmg = Math.max(15, Math.round((playerUnit.atk * mult - enemyUnit.def * 0.32) * variance));
    if (isCrit) rawDmg = Math.round(rawDmg * 1.4);
    if (enemyUnit.shielded) rawDmg = Math.round(rawDmg * 0.5);

    const actionTitle =
      action === 'ultimate'
        ? playerUnit.ultimateName
        : action === 'skill'
        ? playerUnit.skillName
        : 'Linh Khí Công Kích';

    setTimeout(() => {
      setEnemyAnim('hit');
      if (action === 'skill' || action === 'ultimate') {
        setSkillBurstSide('enemy');
      }

      spawnPopup(
        'enemy',
        `-${rawDmg}${isCrit ? ' ⚡ BẠO!' : ''}`,
        action === 'ultimate'
          ? 'text-amber-300 text-2xl'
          : isCrit
          ? 'text-yellow-300 text-xl'
          : 'text-rose-400 text-lg'
      );

      const nextEnemyHp = Math.max(0, enemyUnit.hp - rawDmg);

      setEnemyUnit((prev) => (prev ? { ...prev, hp: nextEnemyHp, shielded: false } : null));
      setPlayerUnit((prev) => {
        if (!prev) return null;
        const nextRage =
          action === 'ultimate'
            ? 0
            : action === 'skill'
            ? Math.max(0, prev.rage - 50)
            : Math.min(100, prev.rage + 30);
        return { ...prev, rage: nextRage, shielded: false };
      });

      pushLog(
        `⚔️ [${playerUnit.name}] tung [${actionTitle}] gây ${rawDmg} sát thương${
          isCrit ? ' (BẠO KÍCH!)' : ''
        }!`,
        true
      );

      setTimeout(() => {
        setPlayerAnim('idle');
        setEnemyAnim('idle');
        setSkillBurstSide(null);

        if (nextEnemyHp <= 0) {
          setIsAnimating(false);
          finishBattle(true);
        } else {
          setIsPlayerTurn(false);
          setIsAnimating(false);
        }
      }, 520);
    }, 240);
  };

  // Đổi Linh Thú giữa trận (Ngự Thú Sư)
  const handleSwitchPet = (idx: number) => {
    if (!isPlayerTurn || isAnimating || idx === activePetIdx || !playerUnit) return;
    const pet = profile.active_pets[idx];
    if (!pet) return;
    const art = getPetArt(pet.name);
    const hpRatio = playerUnit.hp / playerUnit.maxHp;
    const newMaxHp = 220 + pet.max_hp;

    setActivePetIdx(idx);
    setPlayerUnit({
      ...playerUnit,
      name: pet.name,
      artSrc: art.src,
      artFilter: art.filter,
      maxHp: newMaxHp,
      hp: Math.max(1, Math.round(newMaxHp * hpRatio)),
      atk: 26 + pet.atk,
      def: 12 + pet.def,
      skillName: pet.skill_name,
      ultimateName: `Vạn Thú Hợp Kích: ${pet.skill_name}`,
    });
    spawnPopup('player', `✨ RA TRẬN!`, 'text-cyan-300');
    pushLog(`🔄 Đổi Linh Thú xuất chiến sang [${pet.name}]!`, true);
  };

  // Lượt phản công của Đối Thủ (AI)
  useEffect(() => {
    if (phase !== 'battle' || isPlayerTurn || isAnimating || !playerUnit || !enemyUnit) return;

    const timer = setTimeout(() => {
      setIsAnimating(true);

      // AI chọn chiêu thông minh
      let enemyAction: 'basic' | 'skill' | 'defend' | 'ultimate' = 'basic';
      if (enemyUnit.rage >= 100) enemyAction = 'ultimate';
      else if (enemyUnit.rage >= 50 && Math.random() < 0.65) enemyAction = 'skill';
      else if (enemyUnit.hp < enemyUnit.maxHp * 0.35 && Math.random() < 0.35) enemyAction = 'defend';

      if (enemyAction === 'defend') {
        const healAmt = Math.round(enemyUnit.maxHp * 0.14);
        setEnemyUnit((prev) =>
          prev
            ? {
                ...prev,
                hp: Math.min(prev.maxHp, prev.hp + healAmt),
                rage: Math.min(100, prev.rage + 25),
                shielded: true,
              }
            : null
        );
        spawnPopup('enemy', `🛡️ HỘ THUẪN +${healAmt}`, 'text-emerald-300');
        pushLog(`🛡️ Đối thủ [${enemyUnit.name}] bật khiên hộ thể (+${healAmt} HP)!`, false);

        setTimeout(() => {
          setRound((r) => r + 1);
          setIsPlayerTurn(true);
          setIsAnimating(false);
        }, 650);
        return;
      }

      setEnemyAnim('attack');
      const mult = enemyAction === 'ultimate' ? 2.1 : enemyAction === 'skill' ? 1.55 : 1.0;
      const isCrit = Math.random() < 0.18;
      const variance = 0.88 + Math.random() * 0.22;
      let rawDmg = Math.max(12, Math.round((enemyUnit.atk * mult - playerUnit.def * 0.35) * variance));
      if (isCrit) rawDmg = Math.round(rawDmg * 1.35);
      if (playerUnit.shielded) rawDmg = Math.round(rawDmg * 0.5);

      const actionTitle =
        enemyAction === 'ultimate'
          ? enemyUnit.ultimateName
          : enemyAction === 'skill'
          ? enemyUnit.skillName
          : 'Phản Kích';

      setTimeout(() => {
        setPlayerAnim('hit');
        if (enemyAction === 'skill' || enemyAction === 'ultimate') {
          setSkillBurstSide('player');
        }

        spawnPopup(
          'player',
          `-${rawDmg}${playerUnit.shielded ? ' (Đỡ đòn)' : isCrit ? ' ⚡!' : ''}`,
          enemyAction === 'ultimate' ? 'text-amber-300 text-2xl' : 'text-rose-400 text-lg'
        );

        const nextPlayerHp = Math.max(0, playerUnit.hp - rawDmg);
        setPlayerUnit((prev) => (prev ? { ...prev, hp: nextPlayerHp, shielded: false } : null));
        setEnemyUnit((prev) => {
          if (!prev) return null;
          const nextRage =
            enemyAction === 'ultimate'
              ? 0
              : enemyAction === 'skill'
              ? Math.max(0, prev.rage - 50)
              : Math.min(100, prev.rage + 30);
          return { ...prev, rage: nextRage, shielded: false };
        });

        pushLog(
          `💥 [${enemyUnit.name}] dùng [${actionTitle}] gây ${rawDmg} sát thương!`,
          false
        );

        setTimeout(() => {
          setEnemyAnim('idle');
          setPlayerAnim('idle');
          setSkillBurstSide(null);

          if (nextPlayerHp <= 0) {
            setIsAnimating(false);
            finishBattle(false);
          } else {
            setRound((r) => r + 1);
            setIsPlayerTurn(true);
            setIsAnimating(false);
          }
        }, 520);
      }, 240);
    }, 550);

    return () => clearTimeout(timer);
  }, [phase, isPlayerTurn, isAnimating, playerUnit, enemyUnit]);

  // Chế độ Tự Động Đánh (Auto-Battle)
  useEffect(() => {
    if (!autoBattle || phase !== 'battle' || !isPlayerTurn || isAnimating || !playerUnit) return;
    const t = setTimeout(() => {
      if (playerUnit.rage >= 100) handlePlayerAction('ultimate');
      else if (playerUnit.rage >= 50) handlePlayerAction('skill');
      else if (playerUnit.hp < playerUnit.maxHp * 0.35 && !playerUnit.shielded)
        handlePlayerAction('defend');
      else handlePlayerAction('basic');
    }, 500);
    return () => clearTimeout(t);
  }, [autoBattle, phase, isPlayerTurn, isAnimating, playerUnit]);

  // =========================================================================
  // VIEW 1: SẢNH CHỌN ĐỐI THỦ LÔI ĐÀI
  // =========================================================================
  if (phase === 'lobby') {
    return (
      <div className="space-y-6">
        <div className="xianxia-panel rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-700/70 flex items-center justify-center text-red-400 shadow-lg">
              <Swords className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-amber-200 font-xianxia">
                Vạn Thú Đài • Luận Đạo Đánh Theo Lượt
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Đấu 1v1 theo lượt kiểu Pokémon Tiên Hiệp — tự chọn Công Kích, Tuyệt Kỹ, Hộ Thuẫn & Đại Sát Chiêu!
              </p>
            </div>
          </div>

          <button
            onClick={() => startBattle()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:brightness-110 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-red-900/40 transition"
          >
            <Swords className="w-4 h-4" />
            Ghép Đối Thủ Ngẫu Nhiên Ngay
          </button>
        </div>

        {/* Danh sách đối thủ thách đấu */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300/90 mb-3">
            📜 Chọn Cao Thủ Khiêu Chiến Trực Tiếp
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {RIVAL_PRESETS.map((rival, idx) => {
              const art =
                rival.faction === 'NguThu' ? getPetArt(rival.unitName) : getGuArt(rival.unitName);
              return (
                <div
                  key={rival.ownerName}
                  className="xianxia-panel rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-amber-400/60 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden border border-amber-500/40 bg-black shrink-0">
                      <img
                        src={art.src}
                        style={art.filter ? { filter: art.filter } : undefined}
                        alt={rival.unitName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          rival.faction === 'NguThu'
                            ? 'text-cyan-300 bg-cyan-950/80 border-cyan-700'
                            : 'text-purple-300 bg-purple-950/80 border-purple-700'
                        }`}
                      >
                        {rival.faction === 'NguThu' ? '🦁 Ngự Thú' : '🦗 Cổ Sư'} • {rival.realm}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1">{rival.ownerName}</h4>
                      <p className="text-[11px] text-amber-300">Xuất chiến: {rival.unitName}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => startBattle(idx)}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold transition shrink-0"
                  >
                    ⚔️ Thách Đấu
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ĐẤU TRƯỜNG ĐÁNH THEO LƯỢT CÓ HOẠT ẢNH
  // =========================================================================
  if (!playerUnit || !enemyUnit) return null;

  const pHpPct = Math.max(0, (playerUnit.hp / playerUnit.maxHp) * 100);
  const eHpPct = Math.max(0, (enemyUnit.hp / enemyUnit.maxHp) * 100);

  return (
    <div className="space-y-4">
      {/* BATTLE STAGE CANVAS */}
      <div className="relative rounded-2xl overflow-hidden border border-amber-500/40 shadow-2xl">
        {/* Arena Background */}
        <img
          src={getSanctuaryBg(profile.faction)}
          alt="Lôi Đài"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050a09] via-[#050a09]/55 to-[#050a09]/80" />

        {/* Top Battle Status Bar */}
        <div className="relative z-10 px-5 py-3 flex items-center justify-between border-b border-white/10 bg-black/45 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="text-xs font-black uppercase tracking-widest text-amber-300 font-xianxia">
              Hiệp {round}
            </span>
            <span
              className={`text-xs font-bold px-3 py-0.5 rounded-full border ${
                phase === 'ended'
                  ? 'border-amber-400 bg-amber-950/70 text-amber-200'
                  : isPlayerTurn
                  ? 'border-emerald-400 bg-emerald-950/70 text-emerald-300'
                  : 'border-red-400 bg-red-950/70 text-red-300'
              }`}
            >
              {phase === 'ended'
                ? winner === 'player'
                  ? '🏆 BẠN ĐÃ CHIẾN THẮNG!'
                  : '💀 BẠN ĐÃ THẤT BẠI!'
                : isPlayerTurn
                ? '🟢 Lượt Của Bạn — Chọn Chiêu Thức!'
                : '🔴 Lượt Đối Thủ Đang Ra Đòn...'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {phase === 'battle' && (
              <button
                onClick={() => setAutoBattle(!autoBattle)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition ${
                  autoBattle
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                {autoBattle ? 'Đang Tự Đánh' : 'Tự Động Đánh'}
              </button>
            )}
            <button
              onClick={() => setPhase('lobby')}
              className="px-3 py-1 rounded-lg text-xs font-medium border border-slate-700 bg-black/60 hover:bg-slate-800 text-slate-300 transition"
            >
              Rời Lôi Đài
            </button>
          </div>
        </div>

        {/* CENTER DUEL ARENA (PLAYER LEFT vs ENEMY RIGHT) */}
        <div className="relative z-10 px-6 py-10 grid grid-cols-2 gap-6 items-center min-h-[300px]">
          {/* LEFT: PLAYER UNIT */}
          <div className="flex flex-col items-center relative">
            {/* Floating Damage/Heal Popups */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center">
              {popups
                .filter((p) => p.side === 'player')
                .map((p) => (
                  <span
                    key={p.id}
                    className={`font-black drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] animate-dmg-float ${p.color}`}
                  >
                    {p.text}
                  </span>
                ))}
            </div>

            {/* Pet / Gu Sprite with Combat Animations */}
            <div className="relative">
              {skillBurstSide === 'player' && (
                <div className="absolute -inset-6 rounded-full border-4 border-amber-400 bg-red-500/30 animate-skill-burst pointer-events-none z-20" />
              )}

              <div
                className={`w-36 h-36 rounded-2xl overflow-hidden border-2 shadow-2xl bg-black relative ${
                  playerUnit.shielded
                    ? 'border-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.65)]'
                    : 'border-cyan-400 shadow-[0_0_26px_rgba(34,211,238,0.45)]'
                } ${
                  playerAnim === 'attack'
                    ? 'animate-lunge-right'
                    : playerAnim === 'hit'
                    ? 'animate-hit-shake'
                    : 'animate-pet-idle'
                }`}
              >
                <img
                  src={playerUnit.artSrc}
                  style={playerUnit.artFilter ? { filter: playerUnit.artFilter } : undefined}
                  alt={playerUnit.name}
                  className="w-full h-full object-cover"
                />
                {playerUnit.shielded && (
                  <div className="absolute inset-0 bg-emerald-400/20 flex items-end justify-center pb-1">
                    <span className="text-[10px] font-black bg-emerald-950/90 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400">
                      🛡️ HỘ THUẪN
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Player HP & Rage Bars */}
            <div className="w-full max-w-[230px] mt-4 p-3 rounded-xl bg-black/75 border border-cyan-500/30 backdrop-blur-md space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white truncate">{playerUnit.name}</span>
                <span className="font-mono text-[11px] text-emerald-300">
                  {playerUnit.hp}/{playerUnit.maxHp}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${pHpPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-amber-300 pt-0.5">
                <span>🔥 Nộ Khí / Chân Nguyên</span>
                <span className="font-mono font-bold">{playerUnit.rage}/100</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
                  style={{ width: `${playerUnit.rage}%` }}
                />
              </div>
            </div>
          </div>

          {/* RIGHT: ENEMY UNIT */}
          <div className="flex flex-col items-center relative">
            {/* Floating Popups */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center">
              {popups
                .filter((p) => p.side === 'enemy')
                .map((p) => (
                  <span
                    key={p.id}
                    className={`font-black drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] animate-dmg-float ${p.color}`}
                  >
                    {p.text}
                  </span>
                ))}
            </div>

            {/* Enemy Sprite with Combat Animations */}
            <div className="relative">
              {skillBurstSide === 'enemy' && (
                <div className="absolute -inset-6 rounded-full border-4 border-amber-400 bg-cyan-500/30 animate-skill-burst pointer-events-none z-20" />
              )}

              <div
                className={`w-36 h-36 rounded-2xl overflow-hidden border-2 shadow-2xl bg-black relative ${
                  enemyUnit.shielded
                    ? 'border-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.65)]'
                    : 'border-rose-500 shadow-[0_0_26px_rgba(244,63,94,0.45)]'
                } ${
                  enemyAnim === 'attack'
                    ? 'animate-lunge-left'
                    : enemyAnim === 'hit'
                    ? 'animate-hit-shake'
                    : 'animate-pet-idle'
                }`}
              >
                <img
                  src={enemyUnit.artSrc}
                  style={enemyUnit.artFilter ? { filter: enemyUnit.artFilter } : undefined}
                  alt={enemyUnit.name}
                  className="w-full h-full object-cover"
                />
                {enemyUnit.shielded && (
                  <div className="absolute inset-0 bg-emerald-400/20 flex items-end justify-center pb-1">
                    <span className="text-[10px] font-black bg-emerald-950/90 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400">
                      🛡️ HỘ THUẪN
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Enemy HP & Rage Bars */}
            <div className="w-full max-w-[230px] mt-4 p-3 rounded-xl bg-black/75 border border-rose-500/30 backdrop-blur-md space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white truncate">{enemyUnit.name}</span>
                <span className="font-mono text-[11px] text-rose-300">
                  {enemyUnit.hp}/{enemyUnit.maxHp}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-rose-600 to-orange-400 transition-all duration-300"
                  style={{ width: `${eHpPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                <span>Chủ: {enemyUnit.ownerName}</span>
                <span className="font-mono text-amber-300">Nộ {enemyUnit.rage}/100</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-500 to-amber-400 transition-all duration-300"
                  style={{ width: `${enemyUnit.rage}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* COMMAND DECK (4 NÚT KỸ NĂNG ĐÁNH THEO LƯỢT) OR RESULT */}
      {phase === 'battle' ? (
        <div className="xianxia-panel rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* 1. Basic Attack */}
            <button
              onClick={() => handlePlayerAction('basic')}
              disabled={!isPlayerTurn || isAnimating}
              className="p-3 rounded-xl border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/60 text-left transition disabled:opacity-40"
            >
              <div className="flex items-center justify-between text-cyan-300 font-bold text-xs">
                <span className="flex items-center gap-1.5">
                  <Swords className="w-4 h-4" /> Công Kích
                </span>
                <span className="text-[10px] text-amber-300">+30 Nộ</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Đòn đánh linh khí cơ bản (1.0x)</p>
            </button>

            {/* 2. Signature Skill */}
            <button
              onClick={() => handlePlayerAction('skill')}
              disabled={!isPlayerTurn || isAnimating || playerUnit.rage < 50}
              className="p-3 rounded-xl border border-purple-500/40 bg-purple-950/40 hover:bg-purple-900/60 text-left transition disabled:opacity-40"
            >
              <div className="flex items-center justify-between text-purple-300 font-bold text-xs">
                <span className="flex items-center gap-1.5 truncate">
                  <Flame className="w-4 h-4 shrink-0" /> Tuyệt Kỹ
                </span>
                <span className="text-[10px] text-purple-200">50 Nộ</span>
              </div>
              <p className="text-[10px] text-slate-300 mt-1 truncate">{playerUnit.skillName} (1.65x)</p>
            </button>

            {/* 3. Defend & Heal */}
            <button
              onClick={() => handlePlayerAction('defend')}
              disabled={!isPlayerTurn || isAnimating}
              className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/60 text-left transition disabled:opacity-40"
            >
              <div className="flex items-center justify-between text-emerald-300 font-bold text-xs">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-4 h-4" /> Hộ Thuẫn
                </span>
                <span className="text-[10px] text-amber-300">+25 Nộ</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Giảm 50% sát thương + hồi 16% HP</p>
            </button>

            {/* 4. Ultimate */}
            <button
              onClick={() => handlePlayerAction('ultimate')}
              disabled={!isPlayerTurn || isAnimating || playerUnit.rage < 100}
              className={`p-3 rounded-xl border text-left transition disabled:opacity-35 ${
                playerUnit.rage >= 100
                  ? 'border-amber-400 bg-gradient-to-r from-amber-600/40 to-yellow-500/30 hover:brightness-110 shadow-lg shadow-amber-500/25 animate-pulse'
                  : 'border-amber-500/30 bg-amber-950/20'
              }`}
            >
              <div className="flex items-center justify-between text-amber-300 font-extrabold text-xs">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4" /> Đại Sát Chiêu
                </span>
                <span className="text-[10px] text-yellow-200">100 Nộ</span>
              </div>
              <p className="text-[10px] text-amber-200/80 mt-1 truncate">
                2.35x Sát thương hủy diệt!
              </p>
            </button>
          </div>

          {/* Pet Switcher for Ngự Thú Sư with 2-3 pets */}
          {profile.faction === 'NguThu' && profile.active_pets.length > 1 && (
            <div className="pt-2 border-t border-white/10 flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <ArrowLeftRight className="w-3 h-3 text-cyan-400" /> Đổi Linh Thú:
              </span>
              {profile.active_pets.map((pet, idx) => (
                <button
                  key={pet.id}
                  onClick={() => handleSwitchPet(idx)}
                  disabled={!isPlayerTurn || isAnimating || idx === activePetIdx}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                    idx === activePetIdx
                      ? 'border-cyan-400 bg-cyan-950/80 text-cyan-200 font-bold'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-500'
                  }`}
                >
                  {pet.name} (Lv.{pet.level})
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* VICTORY / DEFEAT BANNER */
        <div className="xianxia-panel rounded-2xl p-6 text-center space-y-4">
          {winner === 'player' ? (
            <div className="flex flex-col items-center gap-1">
              <Trophy className="w-10 h-10 text-yellow-400" />
              <h3 className="text-xl font-extrabold text-emerald-300 font-xianxia">
                ĐẠI THẮNG LÔI ĐÀI!
              </h3>
              <p className="text-xs text-slate-300">
                Phần thưởng: <strong className="text-amber-300">+25 ELO</strong> •{' '}
                <strong className="text-cyan-300">+50 Linh/Nguyên Thạch</strong> •{' '}
                <strong className="text-emerald-300">+30 Tu Vi EXP</strong>
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <Skull className="w-10 h-10 text-rose-400" />
              <h3 className="text-xl font-extrabold text-rose-300 font-xianxia">
                BẠI TRẬN LÔI ĐÀI
              </h3>
              <p className="text-xs text-slate-400">
                Thua keo này ta bày keo khác! Hãy bế quan học bài nâng cấp Linh Thú / Cổ Trùng!
              </p>
            </div>
          )}

          <div className="flex justify-center gap-3">
            <button
              onClick={() => startBattle()}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 hover:brightness-110 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Đấu Trận Mới
            </button>
            <button
              onClick={() => setPhase('lobby')}
              className="px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition"
            >
              Về Sảnh Lôi Đài
            </button>
          </div>
        </div>
      )}

      {/* LIVE COMBAT LOGS */}
      <div className="xianxia-panel rounded-2xl p-4 space-y-2">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-300/90 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Chiến Báo Trực Tiếp
        </h4>
        <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
          {logs.map((l) => (
            <div
              key={l.id}
              className={`text-xs px-3 py-1.5 rounded-lg border ${
                l.isPlayer
                  ? 'bg-cyan-950/20 border-cyan-900/40 text-cyan-200'
                  : 'bg-rose-950/20 border-rose-900/40 text-rose-200'
              }`}
            >
              <span className="text-[10px] font-mono text-slate-400 mr-2">[Hiệp {l.round}]</span>
              {l.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
