import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AI_OPPONENTS,
  AiDifficulty,
  applyMoveOnBoard,
  canFreezePiece,
  canSwapPieces,
  ChessMode,
  chooseAiMove,
  chooseAiSkillAction,
  cloneBoard,
  Coord,
  createBoardFromPuzzle,
  createInitialBoard,
  getKyDaoTitle,
  getLegalMovesForPiece,
  getPieceLabel,
  getPieceNameVi,
  hasAnyLegalMove,
  isInCheck,
  KY_DAO_TITLES,
  PieceSide,
  PieceType,
  XIANGQI_PUZZLES,
  XiangqiBoard,
  XiangqiMove,
  XiangqiPiece,
  XiangqiPuzzleDef,
  XIANXIA_SKILLS,
  XianxiaSkillId,
} from '../data/xiangqiEngine';
import {
  ARENA_SKIP_ITEM_ID,
  consumeChessCharge,
  getOwnedBreakthroughItemCount,
  getTodayChessCharges,
  modifyBreakthroughItem,
} from '../data/realmSystem';
import { createInitialStoryState } from '../data/storyEngine';
import { PlayerProfile } from '../types';
import { KyDaoIcon } from './XianxiaIcons';
import { sfx } from '../utils/soundEngine';

interface XiangqiViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

type KyDaoTab = 'ai' | 'puzzle' | 'guide';

interface ActiveMatchState {
  kind: 'ai' | 'puzzle';
  mode: ChessMode;
  difficulty: AiDifficulty;
  puzzleId?: string;
  board: XiangqiBoard;
  turn: PieceSide;
  redMoveCount: number;
  maxMoves?: number;
  lastMove: { from: Coord; to: Coord } | null;
  redQi: number;
  blackQi: number;
  redSkillsLeft: number;
  blackSkillsLeft: number;
  redShieldId: string | null;
  blackShieldId: string | null;
  redFrozenEnemyId: string | null;
  blackFrozenEnemyId: string | null;
  status: 'playing' | 'won' | 'lost';
  statusText: string;
  logs: string[];
}

function getStorageKeySavedMatch(profile: PlayerProfile): string {
  return `pv_xiangqi_saved_${profile.id || profile.username || 'guest'}`;
}

function getStorageKeySolvedPuzzles(profile: PlayerProfile): string {
  return `pv_xiangqi_puzzles_${profile.id || profile.username || 'guest'}`;
}

function formatCoord(c: Coord): string {
  return `(${c.r + 1},${c.c + 1})`;
}

interface CaptureEffectState {
  id: number;
  r: number;
  c: number;
  capturedPiece: XiangqiPiece;
  attackerSide: PieceSide;
  isHeavy: boolean;
  label: string;
}

const STANDARD_SIDE_COUNTS: Array<{ type: PieceType; count: number }> = [
  { type: 'R', count: 2 },
  { type: 'C', count: 2 },
  { type: 'H', count: 2 },
  { type: 'E', count: 2 },
  { type: 'A', count: 2 },
  { type: 'P', count: 5 },
];

function getCapturedPiecesForSide(board: XiangqiBoard, lostSide: PieceSide): XiangqiPiece[] {
  const onBoard: Partial<Record<PieceType, number>> = {};
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.side === lostSide) {
        onBoard[p.type] = (onBoard[p.type] || 0) + 1;
      }
    }
  }
  const captured: XiangqiPiece[] = [];
  for (const { type, count } of STANDARD_SIDE_COUNTS) {
    const missing = Math.max(0, count - (onBoard[type] || 0));
    for (let i = 0; i < missing; i++) {
      captured.push({ id: `cap_${lostSide}_${type}_${i}`, side: lostSide, type });
    }
  }
  return captured;
}

const XIANGQI_STAR_POINTS: Array<[number, number]> = [
  [2, 1], [2, 7], [7, 1], [7, 7],
  [3, 0], [3, 2], [3, 4], [3, 6], [3, 8],
  [6, 0], [6, 2], [6, 4], [6, 6], [6, 8],
];

const SPARK_VECTORS: Array<[number, number]> = [
  [0, -34], [24, -24], [34, 0], [24, 24],
  [0, 34], [-24, 24], [-34, 0], [-24, -24],
];

export const XiangqiView: React.FC<XiangqiViewProps> = ({ profile, setProfile, addToast }) => {
  const [activeTab, setActiveTab] = useState<KyDaoTab>('ai');
  const [selectedMode, setSelectedMode] = useState<ChessMode>('classic');
  const [selectedDifficulty, setSelectedDifficulty] = useState<AiDifficulty>('novice');
  const [match, setMatch] = useState<ActiveMatchState | null>(null);
  const [selectedCell, setSelectedCell] = useState<Coord | null>(null);
  const [pendingSkill, setPendingSkill] = useState<{
    id: XianxiaSkillId;
    swapFirst: Coord | null;
  } | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [puzzleHistory, setPuzzleHistory] = useState<ActiveMatchState[]>([]);
  const [solvedPuzzles, setSolvedPuzzles] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(getStorageKeySolvedPuzzles(profile));
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [savedAiMatch, setSavedAiMatch] = useState<ActiveMatchState | null>(() => {
    try {
      const raw = localStorage.getItem(getStorageKeySavedMatch(profile));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as ActiveMatchState;
      return parsed && parsed.kind === 'ai' && parsed.status === 'playing' ? parsed : null;
    } catch {
      return null;
    }
  });
  const [captureFx, setCaptureFx] = useState<CaptureEffectState | null>(null);
  const [boardShake, setBoardShake] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const captureTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const CHESS_COOLDOWN_MS = 5 * 60 * 1000;
  const formatCooldownMs = (ms: number) => {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (captureTimerRef.current) window.clearTimeout(captureTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const triggerCaptureFx = (
    r: number,
    c: number,
    capturedPiece: XiangqiPiece,
    attackerSide: PieceSide
  ) => {
    const isHeavy = ['R', 'H', 'C', 'K'].includes(capturedPiece.type);
    let label = '';
    if (attackerSide === 'red') {
      switch (capturedPiece.type) {
        case 'R':
          label = '⚔️ TRẢM XE!';
          break;
        case 'C':
          label = '🔥 ĐOẠT PHÁO!';
          break;
        case 'H':
          label = '⚡ PHÁ MÃ!';
          break;
        case 'E':
          label = '💥 PHÁ TƯỢNG!';
          break;
        case 'A':
          label = '🗡️ PHÁ SĨ!';
          break;
        case 'P':
          label = '✨ DIỆT TỐT!';
          break;
        default:
          label = '👑 TRẢM TƯỚNG!';
      }
    } else {
      label = `💥 MẤT ${getPieceNameVi(capturedPiece.type).toUpperCase()}!`;
    }

    if (captureTimerRef.current) window.clearTimeout(captureTimerRef.current);
    setCaptureFx({
      id: Date.now(),
      r,
      c,
      capturedPiece,
      attackerSide,
      isHeavy,
      label,
    });
    captureTimerRef.current = window.setTimeout(() => {
      setCaptureFx(null);
    }, 950);

    if (isHeavy) {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      setBoardShake(true);
      shakeTimerRef.current = window.setTimeout(() => {
        setBoardShake(false);
      }, 280);
    }

    sfx.playChessCapture(isHeavy);
  };

  const chessCharges = getTodayChessCharges(profile);
  const daoYPoints = profile.dao_y_points || 0;
  const totalDaoY = profile.total_dao_y_earned || 0;
  const kyDaoTitle = getKyDaoTitle(totalDaoY);

  // Tự động lưu ván AI đang dở để đóng modal vẫn không mất ván
  useEffect(() => {
    const key = getStorageKeySavedMatch(profile);
    if (match && match.kind === 'ai' && match.status === 'playing') {
      try {
        localStorage.setItem(key, JSON.stringify(match));
        setSavedAiMatch(match);
      } catch {
        // ignore storage quota
      }
    } else if (match && match.kind === 'ai' && match.status !== 'playing') {
      try {
        localStorage.removeItem(key);
        setSavedAiMatch(null);
      } catch {
        // ignore
      }
    }
  }, [match, profile]);

  const activeModifiers = useMemo(() => {
    if (!match) return { frozenIds: new Set<string>(), shieldedIds: new Set<string>() };
    const frozenIds = new Set<string>();
    const shieldedIds = new Set<string>();
    if (match.redFrozenEnemyId) frozenIds.add(match.redFrozenEnemyId);
    if (match.blackFrozenEnemyId) frozenIds.add(match.blackFrozenEnemyId);
    if (match.redShieldId) shieldedIds.add(match.redShieldId);
    if (match.blackShieldId) shieldedIds.add(match.blackShieldId);
    return { frozenIds, shieldedIds };
  }, [match]);

  const legalTargets = useMemo(() => {
    if (!match || match.status !== 'playing' || match.turn !== 'red' || !selectedCell || pendingSkill) {
      return [];
    }
    return getLegalMovesForPiece(match.board, selectedCell, activeModifiers);
  }, [match, selectedCell, pendingSkill, activeModifiers]);

  const redInCheck = useMemo(() => {
    if (!match) return false;
    return isInCheck(match.board, 'red', activeModifiers.frozenIds);
  }, [match, activeModifiers]);

  const blackInCheck = useMemo(() => {
    if (!match) return false;
    return isInCheck(match.board, 'black', activeModifiers.frozenIds);
  }, [match, activeModifiers]);

  // Cấp thưởng khi thắng / giải thế / kết thúc ván
  const grantMatchRewards = (finished: ActiveMatchState) => {
    if (finished.kind === 'ai') {
      const opp = AI_OPPONENTS.find((o) => o.id === finished.difficulty) || AI_OPPONENTS[0];
      if (finished.status === 'won') {
        const modeBonus = finished.mode === 'xianxia' ? 8 : 0;
        const gainDaoY = opp.winRewardDaoY + modeBonus;
        const nextCdUntil = Date.now() + CHESS_COOLDOWN_MS;
        confetti({ particleCount: 95, spread: 75, origin: { y: 0.55 } });
        setProfile((prev) => {
          const curStory = prev.story || createInitialStoryState();
          return {
            ...prev,
            dao_y_points: (prev.dao_y_points || 0) + gainDaoY,
            total_dao_y_earned: (prev.total_dao_y_earned || 0) + gainDaoY,
            chess_wins: (prev.chess_wins || 0) + 1,
            chess_opponent_cooldowns: {
              ...(prev.chess_opponent_cooldowns || {}),
              [finished.difficulty]: nextCdUntil,
            },
            story: {
              ...curStory,
              dao_tam: curStory.dao_tam + 3,
              ma_tinh: Math.max(0, curStory.ma_tinh - opp.winMaTinhPurify),
              destiny_points: Math.min(100, curStory.destiny_points + 2),
            },
          };
        });
        addToast(
          `🏆 Thắng ${opp.name} (${finished.mode === 'xianxia' ? 'Cờ Tu Tiên' : 'Cờ Thường'})! +${gainDaoY} Đạo Ý, -${opp.winMaTinhPurify} Ma Tính & +3 Đạo Tâm!`
        );
      } else if (finished.status === 'lost' && finished.redMoveCount >= 4) {
        const consolation = opp.loseConsolationDaoY;
        setProfile((prev) => ({
          ...prev,
          dao_y_points: (prev.dao_y_points || 0) + consolation,
          total_dao_y_earned: (prev.total_dao_y_earned || 0) + consolation,
        }));
        addToast(`🕯️ Tuy bại trận trước ${opp.name} nhưng tâm cảnh được rèn luyện: +${consolation} Đạo Ý.`);
      }
      return;
    }

    // Puzzle victory
    if (finished.kind === 'puzzle' && finished.status === 'won' && finished.puzzleId) {
      const puzzle = XIANGQI_PUZZLES.find((p) => p.id === finished.puzzleId);
      if (!puzzle) return;
      const alreadySolved = Boolean(solvedPuzzles[puzzle.id]);
      const gainDaoY = alreadySolved ? 2 : puzzle.rewardDaoY;

      if (!alreadySolved) {
        const updatedSolved = { ...solvedPuzzles, [puzzle.id]: true };
        setSolvedPuzzles(updatedSolved);
        try {
          localStorage.setItem(getStorageKeySolvedPuzzles(profile), JSON.stringify(updatedSolved));
        } catch {
          // ignore
        }
      }

      confetti({ particleCount: alreadySolved ? 40 : 100, spread: 70, origin: { y: 0.55 } });
      setProfile((prev) => {
        const curStory = prev.story || createInitialStoryState();
        return {
          ...prev,
          dao_y_points: (prev.dao_y_points || 0) + gainDaoY,
          total_dao_y_earned: (prev.total_dao_y_earned || 0) + gainDaoY,
          chess_puzzles_solved: alreadySolved
            ? prev.chess_puzzles_solved || 0
            : (prev.chess_puzzles_solved || 0) + 1,
          story: {
            ...curStory,
            dao_tam: curStory.dao_tam + (alreadySolved ? 0 : 2),
            ma_tinh: Math.max(0, curStory.ma_tinh - (alreadySolved ? 2 : 10)),
          },
        };
      });
      addToast(
        alreadySolved
          ? `🧩 Ôn tập thành công "${puzzle.title}": +${gainDaoY} Đạo Ý!`
          : `💎 Phá giải lần đầu "${puzzle.title}"! +${gainDaoY} Đạo Ý & -10 Ma Tính!`
      );
    }
  };

  // Lượt AI (Đen) chạy tự động sau 420ms
  useEffect(() => {
    if (!match || match.status !== 'playing' || match.turn !== 'black') return;
    setAiThinking(true);
    const timer = window.setTimeout(() => {
      let curBoard = cloneBoard(match.board);
      let nextBlackQi = match.blackQi;
      let nextBlackSkills = match.blackSkillsLeft;
      let nextBlackShieldId = match.blackShieldId;
      let nextBlackFrozenEnemyId = match.blackFrozenEnemyId;
      // Sau khi Đen đi xong, khiên của Đỏ & băng của Đỏ từ lượt trước sẽ hết hiệu lực
      const nextLogs = [...match.logs];
      let usedSwapTurn = false;

      if (match.kind === 'ai' && match.mode === 'xianxia') {
        const curMods = {
          frozenIds: new Set<string>(
            [match.redFrozenEnemyId, nextBlackFrozenEnemyId].filter(Boolean) as string[]
          ),
          shieldedIds: new Set<string>(
            [match.redShieldId, nextBlackShieldId].filter(Boolean) as string[]
          ),
        };
        const skillDecision = chooseAiSkillAction(
          curBoard,
          match.difficulty,
          nextBlackQi,
          nextBlackSkills,
          curMods
        );
        if (skillDecision) {
          nextBlackQi = Math.max(0, nextBlackQi - 100);
          nextBlackSkills = Math.max(0, nextBlackSkills - 1);
          nextLogs.unshift(skillDecision.logText);

          if (skillDecision.skill === 'shield') {
            nextBlackShieldId = skillDecision.piece.id;
          } else if (skillDecision.skill === 'freeze') {
            nextBlackFrozenEnemyId = skillDecision.piece.id;
          } else if (skillDecision.skill === 'swap') {
            const tmp = curBoard[skillDecision.from.r][skillDecision.from.c];
            curBoard[skillDecision.from.r][skillDecision.from.c] =
              curBoard[skillDecision.to.r][skillDecision.to.c];
            curBoard[skillDecision.to.r][skillDecision.to.c] = tmp;
            usedSwapTurn = true;
          }
        }
      }

      let finalMove: XiangqiMove | null = null;
      const moveMods = {
        frozenIds: new Set<string>(
          [match.redFrozenEnemyId, nextBlackFrozenEnemyId].filter(Boolean) as string[]
        ),
        shieldedIds: new Set<string>(
          [match.redShieldId, nextBlackShieldId].filter(Boolean) as string[]
        ),
      };

      if (!usedSwapTurn) {
        const aiDepthDiff: AiDifficulty = match.kind === 'puzzle' ? 'adept' : match.difficulty;
        finalMove = chooseAiMove(curBoard, aiDepthDiff, moveMods);
        if (!finalMove) {
          const wonMatch: ActiveMatchState = {
            ...match,
            board: curBoard,
            blackQi: nextBlackQi,
            blackSkillsLeft: nextBlackSkills,
            status: 'won',
            statusText: '🎉 Tướng Đen hết nước đi — Đạo Hữu đại thắng!',
            logs: ['🏆 Kỳ thủ Đen vô kế khả thi — Chiếu bí!', ...nextLogs].slice(0, 12),
          };
          setMatch(wonMatch);
          setAiThinking(false);
          grantMatchRewards(wonMatch);
          return;
        }
        const movedPiece = curBoard[finalMove.from.r][finalMove.from.c];
        curBoard = applyMoveOnBoard(curBoard, finalMove);

        if (finalMove.captured) {
          triggerCaptureFx(finalMove.to.r, finalMove.to.c, finalMove.captured, 'black');
        } else {
          sfx.playChessMove();
        }

        // Cộng Khí cho Đen sau nước đi (chế độ Cờ Tu Tiên)
        if (match.mode === 'xianxia') {
          const givesCheck = isInCheck(curBoard, 'red', moveMods.frozenIds);
          const bigCapture =
            finalMove.captured && ['R', 'H', 'C'].includes(finalMove.captured.type);
          nextBlackQi = Math.min(100, nextBlackQi + (givesCheck || bigCapture ? 30 : 20));
        }

        if (movedPiece) {
          const capTxt = finalMove.captured
            ? ` ăn ${getPieceNameVi(finalMove.captured.type)} Đỏ`
            : '';
          nextLogs.unshift(
            `⚫ ${getPieceNameVi(movedPiece.type)} ${formatCoord(finalMove.from)} → ${formatCoord(finalMove.to)}${capTxt}`
          );
        }
      }

      // Hết lượt Đen => hiệu lực shield & freeze của Đỏ đặt trước đó hết hạn
      const redModsAfterBlack = {
        frozenIds: new Set<string>(
          nextBlackFrozenEnemyId ? [nextBlackFrozenEnemyId] : []
        ),
        shieldedIds: new Set<string>(
          nextBlackShieldId ? [nextBlackShieldId] : []
        ),
      };

      const redHasMove = hasAnyLegalMove(curBoard, 'red', redModsAfterBlack);
      const outOfPuzzleMoves =
        match.kind === 'puzzle' &&
        typeof match.maxMoves === 'number' &&
        match.redMoveCount >= match.maxMoves;

      let nextStatus: 'playing' | 'won' | 'lost' = 'playing';
      let nextStatusText =
        match.kind === 'puzzle' && match.maxMoves
          ? `Lượt Đỏ đi (Đã dùng ${match.redMoveCount}/${match.maxMoves} nước)`
          : 'Lượt Đỏ suy tính nước đi...';

      if (!redHasMove) {
        nextStatus = 'lost';
        nextStatusText = '💀 Tướng Đỏ hết nước đi — Đạo Hữu thất bại!';
        nextLogs.unshift('💀 Đối thủ chiếu bí!');
      } else if (outOfPuzzleMoves) {
        nextStatus = 'lost';
        nextStatusText = `⏳ Đã dùng hết ${match.maxMoves} nước nhưng chưa chiếu bí được Đen!`;
        nextLogs.unshift('⏳ Quá số nước quy định của Trân Lung!');
      }

      const nextMatch: ActiveMatchState = {
        ...match,
        board: curBoard,
        turn: nextStatus === 'playing' ? 'red' : 'black',
        lastMove: finalMove ? { from: finalMove.from, to: finalMove.to } : match.lastMove,
        blackQi: nextBlackQi,
        blackSkillsLeft: nextBlackSkills,
        redShieldId: null,
        redFrozenEnemyId: null,
        blackShieldId: nextBlackShieldId,
        blackFrozenEnemyId: nextBlackFrozenEnemyId,
        status: nextStatus,
        statusText: nextStatusText,
        logs: nextLogs.slice(0, 12),
      };

      setMatch(nextMatch);
      setAiThinking(false);
      if (nextStatus !== 'playing') {
        grantMatchRewards(nextMatch);
      }
    }, 420);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match?.turn, match?.status, match?.redMoveCount]);

  const handleSkipChessCooldown = (diffId: AiDifficulty) => {
    const ownedSkip = getOwnedBreakthroughItemCount(profile, ARENA_SKIP_ITEM_ID);
    if (ownedSkip < 1) {
      addToast('⚠️ Cần 1 Khiêu Chiến Lệnh (mua ở Cửa Hàng hoặc nhận khi xong Pomodoro 25p)!');
      return;
    }
    setProfile((prev) => {
      const consumed = modifyBreakthroughItem(prev, ARENA_SKIP_ITEM_ID, -1);
      return {
        ...consumed,
        chess_opponent_cooldowns: {
          ...(consumed.chess_opponent_cooldowns || {}),
          [diffId]: 0,
        },
      };
    });
    addToast('⚡ Đã dùng 1 Khiêu Chiến Lệnh — có thể tái đấu ngay!');
  };

  const handleStartAiMatch = () => {
    const cdUntil = profile.chess_opponent_cooldowns?.[selectedDifficulty] || 0;
    if (cdUntil > Date.now()) {
      addToast(
        `⏳ Đang hồi chiêu đối thủ này (${formatCooldownMs(cdUntil - Date.now())})! Dùng 1 Khiêu Chiến Lệnh để bỏ qua thời gian chờ.`
      );
      return;
    }
    const consumed = consumeChessCharge(profile);
    if (!consumed) {
      addToast(
        '⚠️ Hết Kỳ Duyên Lệnh hôm nay! Hoàn thành 1 phiên Pomodoro 25p để nhận +2 Kỳ Duyên Lệnh hoặc luyện Trân Lung Tàn Cục.'
      );
      return;
    }
    setProfile(consumed);

    const opp = AI_OPPONENTS.find((o) => o.id === selectedDifficulty) || AI_OPPONENTS[0];
    const modeLabel = selectedMode === 'xianxia' ? 'Cờ Tu Tiên (Thần Thông Đối Xứng)' : 'Cờ Thường (Thuần Kỳ Đạo)';
    setSelectedCell(null);
    setPendingSkill(null);
    setShowHint(false);
    setPuzzleHistory([]);
    setMatch({
      kind: 'ai',
      mode: selectedMode,
      difficulty: selectedDifficulty,
      board: createInitialBoard(),
      turn: 'red',
      redMoveCount: 0,
      lastMove: null,
      redQi: selectedMode === 'xianxia' ? 25 : 0,
      blackQi: selectedMode === 'xianxia' ? 25 : 0,
      redSkillsLeft: selectedMode === 'xianxia' ? 2 : 0,
      blackSkillsLeft: selectedMode === 'xianxia' ? 2 : 0,
      redShieldId: null,
      blackShieldId: null,
      redFrozenEnemyId: null,
      blackFrozenEnemyId: null,
      status: 'playing',
      statusText: `Khai cuộc! ${modeLabel} — Lượt Đỏ tiên thủ.`,
      logs: [`♟️ Khai cuộc đối đầu ${opp.name} (${modeLabel}).`],
    });
  };

  const handleResumeSavedMatch = () => {
    if (!savedAiMatch) return;
    setSelectedCell(null);
    setPendingSkill(null);
    setShowHint(false);
    setMatch(savedAiMatch);
    addToast('♻️ Đã khôi phục ván cờ đang đánh dở!');
  };

  const handleStartPuzzle = (puzzle: XiangqiPuzzleDef) => {
    setSelectedCell(null);
    setPendingSkill(null);
    setShowHint(false);
    setPuzzleHistory([]);
    setMatch({
      kind: 'puzzle',
      mode: 'classic',
      difficulty: 'adept',
      puzzleId: puzzle.id,
      board: createBoardFromPuzzle(puzzle),
      turn: 'red',
      redMoveCount: 0,
      maxMoves: puzzle.maxMoves,
      lastMove: null,
      redQi: 0,
      blackQi: 0,
      redSkillsLeft: 0,
      blackSkillsLeft: 0,
      redShieldId: null,
      blackShieldId: null,
      redFrozenEnemyId: null,
      blackFrozenEnemyId: null,
      status: 'playing',
      statusText: `Trân Lung: ${puzzle.title} — Phá cục trong tối đa ${puzzle.maxMoves} nước!`,
      logs: [`🧩 Nhập trận "${puzzle.title}" (Tối đa ${puzzle.maxMoves} nước).`],
    });
  };

  const handleRedMove = (from: Coord, to: Coord) => {
    if (!match || match.status !== 'playing' || match.turn !== 'red' || aiThinking) return;
    const movingPiece = match.board[from.r][from.c];
    if (!movingPiece || movingPiece.side !== 'red') return;

    if (match.kind === 'puzzle') {
      setPuzzleHistory((prev) => [...prev, match]);
    }

    const captured = match.board[to.r][to.c];
    const nextBoard = applyMoveOnBoard(match.board, { from, to });
    const nextRedMoveCount = match.redMoveCount + 1;

    if (captured) {
      triggerCaptureFx(to.r, to.c, captured, 'red');
    } else {
      sfx.playChessMove();
    }

    // Sau khi Đỏ đi, hiệu lực shield/freeze do Đen đặt từ lượt trước kết thúc
    const modsAfterRedMove = {
      frozenIds: new Set<string>(match.redFrozenEnemyId ? [match.redFrozenEnemyId] : []),
      shieldedIds: new Set<string>(match.redShieldId ? [match.redShieldId] : []),
    };

    const blackHasMove = hasAnyLegalMove(nextBoard, 'black', modsAfterRedMove);
    const givesCheck = isInCheck(nextBoard, 'black', modsAfterRedMove.frozenIds);
    const bigCapture = captured && ['R', 'H', 'C'].includes(captured.type);
    const nextRedQi =
      match.mode === 'xianxia'
        ? Math.min(100, match.redQi + (givesCheck || bigCapture ? 30 : 20))
        : 0;

    const capText = captured ? ` ăn ${getPieceNameVi(captured.type)} Đen` : '';
    const checkText = givesCheck ? ' (Chiếu!)' : '';
    const moveLog = `🔴 ${getPieceNameVi(movingPiece.type)} ${formatCoord(from)} → ${formatCoord(to)}${capText}${checkText}`;

    const nextLogs = [moveLog, ...match.logs].slice(0, 12);

    if (!blackHasMove) {
      const wonMatch: ActiveMatchState = {
        ...match,
        board: nextBoard,
        turn: 'black',
        redMoveCount: nextRedMoveCount,
        lastMove: { from, to },
        redQi: nextRedQi,
        blackShieldId: null,
        blackFrozenEnemyId: null,
        status: 'won',
        statusText:
          match.kind === 'puzzle'
            ? `💎 Phá giải Trân Lung sau ${nextRedMoveCount} nước!`
            : '🏆 CHIẾU BÍ! Đạo Hữu toàn thắng!',
        logs: ['🏆 Tuyệt sát! Đối thủ hết nước giải vây.', ...nextLogs].slice(0, 12),
      };
      setMatch(wonMatch);
      setSelectedCell(null);
      grantMatchRewards(wonMatch);
      return;
    }

    setMatch({
      ...match,
      board: nextBoard,
      turn: 'black',
      redMoveCount: nextRedMoveCount,
      lastMove: { from, to },
      redQi: nextRedQi,
      blackShieldId: null,
      blackFrozenEnemyId: null,
      statusText: 'Đối thủ đang suy tính...',
      logs: nextLogs,
    });
    setSelectedCell(null);
  };

  const handleActivateSkill = (skillId: XianxiaSkillId) => {
    if (!match || match.status !== 'playing' || match.turn !== 'red' || aiThinking) return;
    if (match.mode !== 'xianxia') return;
    if (match.redQi < 100 || match.redSkillsLeft <= 0) {
      addToast('⚡ Chưa đủ 100 Linh Khí hoặc đã hết lượt Thần Thông trong ván này!');
      return;
    }
    if (skillId === 'freeze' && redInCheck) {
      addToast('⚠️ Tướng Đỏ đang bị chiếu, không thể thi triển Hàn Băng Phong Ấn!');
      return;
    }
    setSelectedCell(null);
    setPendingSkill((prev) => (prev?.id === skillId ? null : { id: skillId, swapFirst: null }));
  };

  const handleSkillBoardClick = (r: number, c: number) => {
    if (!match || !pendingSkill) return;
    const piece = match.board[r][c];

    if (pendingSkill.id === 'shield') {
      if (!piece || piece.side !== 'red' || piece.type === 'K') {
        addToast('🛡️ Chọn 1 quân Đỏ của bạn (trừ Tướng) để bọc Huyền Giáp Kim Thân.');
        return;
      }
      setMatch({
        ...match,
        redQi: Math.max(0, match.redQi - 100),
        redSkillsLeft: Math.max(0, match.redSkillsLeft - 1),
        redShieldId: piece.id,
        logs: [
          `🛡️ Bạn thi triển Huyền Giáp Kim Thân lên ${getPieceNameVi(piece.type)} Đỏ!`,
          ...match.logs,
        ].slice(0, 12),
      });
      setPendingSkill(null);
      addToast(`🛡️ Đã bảo vệ ${getPieceNameVi(piece.type)} Đỏ trong lượt này!`);
      return;
    }

    if (pendingSkill.id === 'freeze') {
      if (!piece || !canFreezePiece(match.board, 'red', piece, activeModifiers)) {
        addToast('❄️ Chọn 1 quân Đen hợp lệ (trừ Tướng, không tạo bế tắc phi thể thao) để đóng băng.');
        return;
      }
      setMatch({
        ...match,
        redQi: Math.max(0, match.redQi - 100),
        redSkillsLeft: Math.max(0, match.redSkillsLeft - 1),
        redFrozenEnemyId: piece.id,
        logs: [
          `❄️ Bạn thi triển Hàn Băng Phong Ấn lên ${getPieceNameVi(piece.type)} Đen!`,
          ...match.logs,
        ].slice(0, 12),
      });
      setPendingSkill(null);
      addToast(`❄️ Đã phong ấn ${getPieceNameVi(piece.type)} Đen trong 1 lượt!`);
      return;
    }

    if (pendingSkill.id === 'swap') {
      if (!piece || piece.side !== 'red' || !['P', 'A', 'E'].includes(piece.type)) {
        addToast('☯️ Chỉ có thể chọn quân Tốt / Sĩ / Tượng của bạn để hoán đổi.');
        return;
      }
      if (!pendingSkill.swapFirst) {
        setPendingSkill({ id: 'swap', swapFirst: { r, c } });
        return;
      }
      const first = pendingSkill.swapFirst;
      if (first.r === r && first.c === c) {
        setPendingSkill({ id: 'swap', swapFirst: null });
        return;
      }
      if (!canSwapPieces(match.board, 'red', first, { r, c }, activeModifiers.frozenIds)) {
        addToast('⚠️ Hai quân này không thể hoán đổi (vi phạm vùng Sĩ/Tượng hoặc làm hở Tướng)!');
        return;
      }
      const nextBoard = cloneBoard(match.board);
      const tmp = nextBoard[first.r][first.c];
      nextBoard[first.r][first.c] = nextBoard[r][c];
      nextBoard[r][c] = tmp;

      const modsAfterSwap = {
        frozenIds: new Set<string>(match.redFrozenEnemyId ? [match.redFrozenEnemyId] : []),
        shieldedIds: new Set<string>(match.redShieldId ? [match.redShieldId] : []),
      };
      const blackHasMove = hasAnyLegalMove(nextBoard, 'black', modsAfterSwap);
      const swapLogs = [
        `☯️ Bạn thi triển Di Tinh Hoán Đấu: ${formatCoord(first)} ⇄ ${formatCoord({ r, c })}!`,
        ...match.logs,
      ].slice(0, 12);

      setPendingSkill(null);
      if (!blackHasMove) {
        const wonMatch: ActiveMatchState = {
          ...match,
          board: nextBoard,
          turn: 'black',
          redMoveCount: match.redMoveCount + 1,
          redQi: Math.max(0, match.redQi - 100),
          redSkillsLeft: Math.max(0, match.redSkillsLeft - 1),
          blackShieldId: null,
          blackFrozenEnemyId: null,
          status: 'won',
          statusText: '🏆 Di Tinh Hoán Đấu lập tức tạo thế tuyệt sát!',
          logs: swapLogs,
        };
        setMatch(wonMatch);
        grantMatchRewards(wonMatch);
        return;
      }

      setMatch({
        ...match,
        board: nextBoard,
        turn: 'black',
        redMoveCount: match.redMoveCount + 1,
        redQi: Math.max(0, match.redQi - 100),
        redSkillsLeft: Math.max(0, match.redSkillsLeft - 1),
        blackShieldId: null,
        blackFrozenEnemyId: null,
        statusText: 'Đối thủ đang suy tính...',
        logs: swapLogs,
      });
    }
  };

  const handleCellClick = (r: number, c: number) => {
    if (!match || match.status !== 'playing' || match.turn !== 'red' || aiThinking) return;
    if (pendingSkill) {
      handleSkillBoardClick(r, c);
      return;
    }

    const clickedPiece = match.board[r][c];
    if (selectedCell) {
      const isLegal = legalTargets.some((t) => t.r === r && t.c === c);
      if (isLegal) {
        handleRedMove(selectedCell, { r, c });
        return;
      }
      if (selectedCell.r === r && selectedCell.c === c) {
        setSelectedCell(null);
        return;
      }
    }

    if (clickedPiece && clickedPiece.side === 'red') {
      if (activeModifiers.frozenIds.has(clickedPiece.id)) {
        addToast('❄️ Quân này đang bị Hàn Băng Phong Ấn, không thể di chuyển lượt này!');
        return;
      }
      setSelectedCell({ r, c });
    } else {
      setSelectedCell(null);
    }
  };

  const handleResign = () => {
    if (!match || match.status !== 'playing') {
      setMatch(null);
      return;
    }
    const lostMatch: ActiveMatchState = {
      ...match,
      status: 'lost',
      statusText:
        match.redMoveCount >= 4
          ? '🏳️ Đạo Hữu đã nhận thua — giữ tâm bình thản cho ván sau.'
          : '🏳️ Đã thoát ván đấu.',
      logs: ['🏳️ Đạo Hữu chủ động thu binh nhận thua.', ...match.logs].slice(0, 12),
    };
    setMatch(lostMatch);
    grantMatchRewards(lostMatch);
  };

  const handleUndoPuzzle = () => {
    if (!match || match.kind !== 'puzzle' || puzzleHistory.length === 0 || aiThinking) return;
    const prevState = puzzleHistory[puzzleHistory.length - 1];
    setPuzzleHistory((prev) => prev.slice(0, -1));
    setSelectedCell(null);
    setMatch({ ...prevState, status: 'playing' });
  };

  // =========================================================================
  // GIAO DIỆN ĐANG ĐÁNH CỜ
  // =========================================================================
  if (match) {
    const oppInfo =
      match.kind === 'ai'
        ? AI_OPPONENTS.find((o) => o.id === match.difficulty) || AI_OPPONENTS[0]
        : null;
    const activePuzzle =
      match.kind === 'puzzle'
        ? XIANGQI_PUZZLES.find((p) => p.id === match.puzzleId) || null
        : null;

    return (
      <div className="space-y-4">
        {/* Top Match Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/30 bg-black/50 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{oppInfo ? oppInfo.avatar : '🧩'}</span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-amber-200">
                  {oppInfo ? oppInfo.name : activePuzzle?.title}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    match.mode === 'xianxia'
                      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                      : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  }`}
                >
                  {match.kind === 'puzzle'
                    ? `Tàn Cục • Tối đa ${match.maxMoves} nước`
                    : match.mode === 'xianxia'
                    ? '⚡ Cờ Tu Tiên (Đối Xứng)'
                    : '♟️ Cờ Thường (Thuần Kỳ Đạo)'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">{match.statusText}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {match.kind === 'puzzle' && activePuzzle && (
              <>
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-950/40 hover:bg-amber-900/50 text-amber-200 text-xs font-bold transition"
                >
                  💡 {showHint ? 'Ẩn Gợi Ý' : 'Gợi Ý'}
                </button>
                <button
                  type="button"
                  onClick={handleUndoPuzzle}
                  disabled={puzzleHistory.length === 0 || aiThinking}
                  className="px-3 py-1.5 rounded-xl border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 disabled:opacity-40 text-cyan-200 text-xs font-bold transition"
                >
                  ↩️ Đi Lại
                </button>
                <button
                  type="button"
                  onClick={() => handleStartPuzzle(activePuzzle)}
                  className="px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-200 text-xs font-bold transition"
                >
                  🔄 Giải Lại
                </button>
              </>
            )}

            {match.status === 'playing' ? (
              <button
                type="button"
                onClick={handleResign}
                className="px-3 py-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/50 text-rose-200 text-xs font-bold transition"
              >
                🏳️ Nhận Thua
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMatch(null);
                  setPendingSkill(null);
                  setSelectedCell(null);
                }}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black transition hover:brightness-110"
              >
                ↩️ Quay Lại Kỳ Đài
              </button>
            )}
            {match.kind === 'ai' && match.status === 'playing' && (
              <button
                type="button"
                onClick={() => {
                  setMatch(null);
                  addToast('💾 Đã lưu ván cờ hiện tại — quay lại đánh tiếp bất cứ lúc nào!');
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-600 bg-slate-900/80 hover:bg-slate-800 text-slate-200 text-xs font-bold transition"
                title="Đóng ván tạm thời (vẫn lưu tiến độ)"
              >
                💾 Tạm Dừng
              </button>
            )}
          </div>
        </div>

        {showHint && activePuzzle && (
          <div className="rounded-xl border border-amber-400/50 bg-amber-950/45 px-4 py-2.5 text-xs text-amber-100">
            <strong className="text-amber-300">💡 Bí Quyết Phá Cục:</strong> {activePuzzle.hint}
          </div>
        )}

        {pendingSkill && (
          <div className="rounded-xl border border-cyan-400/70 bg-cyan-950/60 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-cyan-100">
            <span>
              {pendingSkill.id === 'shield' &&
                '🛡️ Nhấn vào 1 quân Đỏ của bạn (trừ Tướng) để bọc Huyền Giáp Kim Thân.'}
              {pendingSkill.id === 'freeze' &&
                '❄️ Nhấn vào 1 quân Đen (trừ Tướng) để đóng băng 1 lượt.'}
              {pendingSkill.id === 'swap' &&
                (pendingSkill.swapFirst
                  ? `☯️ Đã chọn quân thứ nhất ${formatCoord(pendingSkill.swapFirst)} — nhấn vào quân Tốt/Sĩ/Tượng Đỏ thứ hai để hoán đổi.`
                  : '☯️ Chọn quân Tốt / Sĩ / Tượng Đỏ thứ nhất để hoán đổi vị trí.')}
            </span>
            <button
              type="button"
              onClick={() => setPendingSkill(null)}
              className="px-2.5 py-1 rounded-lg bg-black/50 border border-cyan-400/40 text-cyan-200 font-bold shrink-0"
            >
              Hủy
            </button>
          </div>
        )}

        {/* Main 2-Column Layout: Board + Info/Skills */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* BÀN CỜ TƯỚNG CỔ ĐIỂN HOÀNG KIM + HIỆU ỨNG ĂN QUÂN */}
          <div className="lg:col-span-7 flex flex-col items-center gap-2">
            {/* Khay quân Đỏ bị ăn (chế độ Đấu AI) */}
            {match.kind === 'ai' && (
              <div className="w-full max-w-[490px] flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border border-amber-500/20 bg-black/45 text-[11px]">
                <span className="text-slate-400 font-semibold shrink-0">⚫ Đen đã đoạt:</span>
                <div className="flex flex-wrap items-center gap-1 min-h-[20px]">
                  {getCapturedPiecesForSide(match.board, 'red').length === 0 ? (
                    <span className="text-[10px] text-slate-600 italic">Chưa mất quân nào</span>
                  ) : (
                    getCapturedPiecesForSide(match.board, 'red').map((cp) => (
                      <span
                        key={cp.id}
                        className="w-5 h-5 rounded-full xiangqi-piece-red flex items-center justify-center font-serif text-[11px] font-black shadow-sm"
                        title={getPieceNameVi(cp.type)}
                      >
                        {getPieceLabel(cp)}
                      </span>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Khung Bàn Cờ Gỗ Tử Đàn Khảm Vàng */}
            <div
              className={`relative w-full max-w-[490px] rounded-2xl border-2 border-amber-500/55 bg-gradient-to-b from-[#2f1a0d] via-[#211208] to-[#160c05] p-3 sm:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(253,224,71,0.22)] ${
                boardShake ? 'animate-chess-shake' : ''
              }`}
            >
              {/* 4 Góc Hoa Văn Đồng Vàng Cổ */}
              <span className="pointer-events-none absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-amber-400/75 rounded-tl-sm" />
              <span className="pointer-events-none absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-amber-400/75 rounded-tr-sm" />
              <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-amber-400/75 rounded-bl-sm" />
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-amber-400/75 rounded-br-sm" />

              {/* Ký hiệu lộ cột phía trên (Đen 1 -> 9) */}
              <div className="grid grid-cols-9 text-center text-[9px] font-mono text-amber-300/60 pb-1 select-none">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span key={`top-col-${n}`}>{n}</span>
                ))}
              </div>

              <div
                className="relative w-full rounded-lg overflow-hidden shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)] border border-amber-600/55"
                style={{ aspectRatio: '9 / 10' }}
              >
                {/* SVG Bàn Cờ Gỗ Hoàng Dương Cổ Điển */}
                <svg viewBox="0 0 90 100" className="w-full h-full block">
                  <defs>
                    <radialGradient id="xiangqiWoodBg" cx="50%" cy="46%" r="72%">
                      <stop offset="0%" stopColor="#efd49d" />
                      <stop offset="55%" stopColor="#ddb372" />
                      <stop offset="100%" stopColor="#c4914e" />
                    </radialGradient>
                    <linearGradient id="xiangqiRiverBg" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#b98643" stopOpacity="0.28" />
                      <stop offset="50%" stopColor="#f3dfb4" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#b98643" stopOpacity="0.28" />
                    </linearGradient>
                  </defs>

                  {/* Nền gỗ ấm */}
                  <rect x="0" y="0" width="90" height="100" fill="url(#xiangqiWoodBg)" />

                  {/* Vân gỗ ngang mảnh tạo chất liệu thật */}
                  {[8, 17, 26, 35, 44, 57, 66, 75, 84, 93].map((y, idx) => (
                    <line
                      key={`grain-${idx}`}
                      x1="0"
                      y1={y}
                      x2="90"
                      y2={y + (idx % 2 === 0 ? 0.5 : -0.5)}
                      stroke="#8b5a2b"
                      strokeWidth="0.25"
                      strokeOpacity="0.16"
                    />
                  ))}

                  {/* Dải Sông Sở Hà Hán Giới */}
                  <rect x="5" y="45" width="80" height="10" fill="url(#xiangqiRiverBg)" />
                  <path
                    d="M 7 49.8 Q 13 48.2 19 49.8 T 31 49.8 M 59 50.2 Q 65 48.6 71 50.2 T 83 50.2"
                    fill="none"
                    stroke="#6b4220"
                    strokeWidth="0.3"
                    strokeOpacity="0.25"
                  />
                  {/* Ấn triện Thái Cực / Hoa Sen giữa sông */}
                  <circle cx="45" cy="50" r="3.4" fill="none" stroke="#6b4220" strokeWidth="0.32" strokeOpacity="0.32" />
                  <circle cx="45" cy="50" r="1.1" fill="#6b4220" fillOpacity="0.25" />

                  {/* Viền kép ngoài bàn cờ */}
                  <rect x="3.9" y="3.9" width="82.2" height="92.2" fill="none" stroke="#4a2b13" strokeWidth="0.7" strokeOpacity="0.88" />
                  <rect x="5" y="5" width="80" height="90" fill="none" stroke="#4a2b13" strokeWidth="0.42" strokeOpacity="0.85" />

                  {/* 10 Đường ngang */}
                  {Array.from({ length: 10 }).map((_, r) => (
                    <line
                      key={`row-${r}`}
                      x1="5"
                      y1={5 + r * 10}
                      x2="85"
                      y2={5 + r * 10}
                      stroke="#4a2b13"
                      strokeWidth="0.36"
                      strokeOpacity="0.85"
                    />
                  ))}

                  {/* 9 Đường dọc */}
                  {Array.from({ length: 9 }).map((_, c) => {
                    const x = 5 + c * 10;
                    if (c === 0 || c === 8) {
                      return (
                        <line
                          key={`col-${c}`}
                          x1={x}
                          y1="5"
                          x2={x}
                          y2="95"
                          stroke="#4a2b13"
                          strokeWidth="0.42"
                          strokeOpacity="0.85"
                        />
                      );
                    }
                    return (
                      <g key={`col-${c}`}>
                        <line x1={x} y1="5" x2={x} y2="45" stroke="#4a2b13" strokeWidth="0.36" strokeOpacity="0.85" />
                        <line x1={x} y1="55" x2={x} y2="95" stroke="#4a2b13" strokeWidth="0.36" strokeOpacity="0.85" />
                      </g>
                    );
                  })}

                  {/* 14 Điểm hoa văn vị trí Pháo & Tốt chuẩn */}
                  {XIANGQI_STAR_POINTS.map(([sr, sc]) => {
                    const x = 5 + sc * 10;
                    const y = 5 + sr * 10;
                    const d = 1.15;
                    const len = 1.85;
                    const showLeft = sc > 0;
                    const showRight = sc < 8;
                    return (
                      <g key={`star-${sr}-${sc}`} stroke="#4a2b13" strokeWidth="0.35" strokeOpacity="0.8" fill="none">
                        {showLeft && (
                          <>
                            <polyline points={`${x - d - len},${y - d} ${x - d},${y - d} ${x - d},${y - d - len}`} />
                            <polyline points={`${x - d - len},${y + d} ${x - d},${y + d} ${x - d},${y + d + len}`} />
                          </>
                        )}
                        {showRight && (
                          <>
                            <polyline points={`${x + d + len},${y - d} ${x + d},${y - d} ${x + d},${y - d - len}`} />
                            <polyline points={`${x + d + len},${y + d} ${x + d},${y + d} ${x + d},${y + d + len}`} />
                          </>
                        )}
                      </g>
                    );
                  })}

                  {/* Chữ Sông Sở Hà Hán Giới */}
                  <text
                    x="24"
                    y="51.5"
                    textAnchor="middle"
                    fill="#4a2b13"
                    fillOpacity="0.82"
                    fontSize="4.1"
                    fontWeight="bold"
                    fontFamily="serif"
                  >
                    楚 河
                  </text>
                  <text
                    x="66"
                    y="51.5"
                    textAnchor="middle"
                    fill="#4a2b13"
                    fillOpacity="0.82"
                    fontSize="4.1"
                    fontWeight="bold"
                    fontFamily="serif"
                  >
                    漢 界
                  </text>

                  {/* Đường chéo Cửu Cung Đen & Đỏ */}
                  <line x1="35" y1="5" x2="55" y2="25" stroke="#4a2b13" strokeWidth="0.38" strokeOpacity="0.82" />
                  <line x1="55" y1="5" x2="35" y2="25" stroke="#4a2b13" strokeWidth="0.38" strokeOpacity="0.82" />
                  <line x1="35" y1="75" x2="55" y2="95" stroke="#4a2b13" strokeWidth="0.38" strokeOpacity="0.82" />
                  <line x1="55" y1="75" x2="35" y2="95" stroke="#4a2b13" strokeWidth="0.38" strokeOpacity="0.82" />
                </svg>

                {/* Lớp Ô Tương Tác & Quân Cờ 3D */}
                <div className="absolute inset-0 grid grid-cols-9 grid-rows-10">
                  {match.board.map((row, r) =>
                    row.map((piece, c) => {
                      const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                      const isSwapFirst =
                        pendingSkill?.id === 'swap' &&
                        pendingSkill.swapFirst?.r === r &&
                        pendingSkill.swapFirst?.c === c;
                      const isLegalTarget = legalTargets.some((t) => t.r === r && t.c === c);
                      const isLastFrom = match.lastMove?.from.r === r && match.lastMove?.from.c === c;
                      const isLastTo = match.lastMove?.to.r === r && match.lastMove?.to.c === c;
                      const isShielded = piece ? activeModifiers.shieldedIds.has(piece.id) : false;
                      const isFrozen = piece ? activeModifiers.frozenIds.has(piece.id) : false;
                      const isKingAlert =
                        piece?.type === 'K' &&
                        ((piece.side === 'red' && redInCheck) || (piece.side === 'black' && blackInCheck));

                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => handleCellClick(r, c)}
                          className="relative flex items-center justify-center focus:outline-none group"
                        >
                          {/* Highlight nước vừa đi */}
                          {(isLastFrom || isLastTo) && !isSelected && (
                            <span className="absolute inset-1 rounded-full border-2 border-amber-500/75 bg-amber-300/20 pointer-events-none" />
                          )}

                          {/* Gợi ý nước đi hợp lệ lên ô trống */}
                          {isLegalTarget && !piece && (
                            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white/80 shadow-[0_0_10px_rgba(16,185,129,0.95)] group-hover:scale-125 transition pointer-events-none z-10" />
                          )}

                          {/* Gợi ý 4 góc khóa mục tiêu có thể ăn */}
                          {isLegalTarget && piece && (
                            <span className="absolute inset-0.5 pointer-events-none z-20 animate-pulse">
                              <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-rose-500" />
                              <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-rose-500" />
                              <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-rose-500" />
                              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-rose-500" />
                            </span>
                          )}

                          {/* Quân Cờ Điêu Khắc 3D */}
                          {piece && (
                            <div
                              className={`relative w-[86%] h-[86%] rounded-full flex items-center justify-center font-serif font-black select-none transition-all duration-150 ${
                                piece.side === 'red' ? 'xiangqi-piece-red' : 'xiangqi-piece-black'
                              } ${
                                isSelected || isSwapFirst
                                  ? '-translate-y-1 scale-110 ring-2 ring-amber-300 shadow-[0_10px_18px_rgba(251,191,36,0.75)] z-10'
                                  : 'group-hover:scale-105'
                              } ${isKingAlert ? 'ring-2 ring-rose-500 animate-pulse' : ''} ${
                                isShielded ? 'ring-2 ring-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.85)]' : ''
                              } ${isFrozen ? 'ring-2 ring-cyan-300 opacity-85 shadow-[0_0_14px_rgba(34,211,238,0.85)]' : ''}`}
                              style={{ fontSize: 'clamp(14px, 2.35vw, 21px)' }}
                              title={`${getPieceNameVi(piece.type)} (${piece.side === 'red' ? 'Đỏ' : 'Đen'})${
                                isShielded ? ' • Đang bật Kim Thân' : ''
                              }${isFrozen ? ' • Đang bị Phong Ấn' : ''}`}
                            >
                              {/* Vòng khắc âm chìm bên trong mặt quân cờ */}
                              <span
                                className={`pointer-events-none absolute inset-[3px] rounded-full border ${
                                  piece.side === 'red'
                                    ? 'border-[#991b1b]/35'
                                    : 'border-[#5eead4]/30'
                                }`}
                              />
                              <span className="relative z-10 leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.28)]">
                                {getPieceLabel(piece)}
                              </span>
                              {isShielded && (
                                <span className="absolute -top-1 -right-1 text-[10px] leading-none z-20">🛡️</span>
                              )}
                              {isFrozen && (
                                <span className="absolute -top-1 -right-1 text-[10px] leading-none z-20">❄️</span>
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* HIỆU ỨNG CHIẾN KỸ KHI ĂN QUÂN ĐỊCH */}
                {captureFx && (
                  <div
                    key={captureFx.id}
                    className="pointer-events-none absolute z-30"
                    style={{
                      left: `${((captureFx.c + 0.5) / 9) * 100}%`,
                      top: `${((captureFx.r + 0.5) / 10) * 100}%`,
                    }}
                  >
                    {/* Sóng xung kích lan tỏa */}
                    <div
                      className={`absolute w-12 h-12 rounded-full border-[3px] animate-chess-shockwave ${
                        captureFx.attackerSide === 'red'
                          ? 'border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.9)]'
                          : 'border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.9)]'
                      }`}
                    />
                    {captureFx.isHeavy && (
                      <div
                        className="absolute w-14 h-14 rounded-full border-2 border-orange-400/80 animate-chess-shockwave"
                        style={{ animationDelay: '70ms' }}
                      />
                    )}

                    {/* Vệt kiếm khí chém ngang */}
                    <div
                      className={`absolute w-20 h-1.5 rounded-full animate-chess-slash ${
                        captureFx.attackerSide === 'red'
                          ? 'bg-gradient-to-r from-transparent via-amber-200 to-transparent shadow-[0_0_12px_#fde047]'
                          : 'bg-gradient-to-r from-transparent via-rose-300 to-transparent shadow-[0_0_12px_#fb7185]'
                      }`}
                    />

                    {/* Tàn ảnh quân cờ bị đánh vỡ */}
                    <div
                      className={`absolute w-9 h-9 rounded-full flex items-center justify-center font-serif font-black text-base animate-chess-ghost ${
                        captureFx.capturedPiece.side === 'red'
                          ? 'xiangqi-piece-red'
                          : 'xiangqi-piece-black'
                      }`}
                    >
                      {getPieceLabel(captureFx.capturedPiece)}
                    </div>

                    {/* Tia lửa / linh khí bắn 8 hướng */}
                    {SPARK_VECTORS.map(([dx, dy], i) => (
                      <span
                        key={i}
                        className={`absolute w-2 h-2 rounded-full animate-chess-spark ${
                          captureFx.attackerSide === 'red'
                            ? i % 2 === 0
                              ? 'bg-amber-300 shadow-[0_0_8px_#fbbf24]'
                              : 'bg-cyan-300 shadow-[0_0_8px_#22d3ee]'
                            : 'bg-rose-400 shadow-[0_0_8px_#fb7185]'
                        }`}
                        style={
                          {
                            '--dx': `${dx * (captureFx.isHeavy ? 1.3 : 1)}px`,
                            '--dy': `${dy * (captureFx.isHeavy ? 1.3 : 1)}px`,
                          } as React.CSSProperties
                        }
                      />
                    ))}

                    {/* Chữ chiến công bay lên */}
                    <div
                      className={`absolute whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-wide shadow-lg border animate-chess-float-label ${
                        captureFx.attackerSide === 'red'
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-300 text-slate-950 border-yellow-100'
                          : 'bg-gradient-to-r from-rose-700 to-rose-500 text-white border-rose-200'
                      }`}
                    >
                      {captureFx.label}
                    </div>
                  </div>
                )}
              </div>

              {/* Ký hiệu lộ cột phía dưới (Đỏ 九 -> 一) */}
              <div className="grid grid-cols-9 text-center text-[10px] font-serif text-amber-300/70 pt-1 select-none">
                {['九', '八', '七', '六', '五', '四', '三', '二', '一'].map((ch, i) => (
                  <span key={`bot-col-${i}`}>{ch}</span>
                ))}
              </div>
            </div>

            {/* Khay quân Đen bị Đỏ chém (chế độ Đấu AI) */}
            {match.kind === 'ai' && (
              <div className="w-full max-w-[490px] flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border border-emerald-500/25 bg-black/45 text-[11px]">
                <span className="text-amber-300 font-semibold shrink-0">🔴 Chiến lợi phẩm:</span>
                <div className="flex flex-wrap items-center gap-1 min-h-[20px]">
                  {getCapturedPiecesForSide(match.board, 'black').length === 0 ? (
                    <span className="text-[10px] text-slate-600 italic">Chưa ăn quân nào</span>
                  ) : (
                    getCapturedPiecesForSide(match.board, 'black').map((cp) => (
                      <span
                        key={cp.id}
                        className="w-5 h-5 rounded-full xiangqi-piece-black flex items-center justify-center font-serif text-[11px] font-black shadow-sm"
                        title={getPieceNameVi(cp.type)}
                      >
                        {getPieceLabel(cp)}
                      </span>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* CỘT PHẢI: KHÍ / THẦN THÔNG ĐỐI XỨNG & NHẬT KÝ NƯỚC ĐI */}
          <div className="lg:col-span-5 space-y-3">
            {/* Thanh Trạng Thái Hai Bên (đặc biệt rõ ràng ở chế độ Cờ Tu Tiên) */}
            {match.mode === 'xianxia' ? (
              <div className="space-y-2.5">
                {/* Bên Đen (AI) */}
                <div className="rounded-xl border border-cyan-500/30 bg-black/45 p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-cyan-200">
                      ⚫ {oppInfo?.name || 'Đối Thủ'} (AI)
                    </span>
                    <span className="text-[11px] font-mono text-cyan-300">
                      Linh Khí: {match.blackQi}/100 • Thần Thông: {match.blackSkillsLeft}/2
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-700">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-teal-300 transition-all duration-300"
                      style={{ width: `${match.blackQi}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    ⚖️ Luật công bằng: AI cũng tích Linh Khí và thi triển Thần Thông giống bạn!
                  </p>
                </div>

                {/* Bên Đỏ (Người chơi) + Nút 3 Thần Thông */}
                <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-3 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-200">🔴 Đạo Hữu (Quân Đỏ)</span>
                    <span className="text-[11px] font-mono text-amber-300">
                      Linh Khí: {match.redQi}/100 • Thần Thông: {match.redSkillsLeft}/2
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-700">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
                      style={{ width: `${match.redQi}%` }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    {XIANXIA_SKILLS.map((sk) => {
                      const canCast =
                        match.status === 'playing' &&
                        match.turn === 'red' &&
                        !aiThinking &&
                        match.redQi >= sk.cost &&
                        match.redSkillsLeft > 0 &&
                        !(sk.id === 'freeze' && redInCheck);
                      const isActive = pendingSkill?.id === sk.id;
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          disabled={!canCast && !isActive}
                          onClick={() => handleActivateSkill(sk.id)}
                          className={`w-full text-left rounded-lg border px-2.5 py-2 transition ${
                            isActive
                              ? 'border-cyan-300 bg-cyan-500/25 text-white'
                              : canCast
                              ? 'border-amber-400/60 bg-black/50 hover:bg-amber-900/35 text-amber-100'
                              : 'border-slate-800 bg-black/30 text-slate-500 opacity-65 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span>
                              {sk.icon} {sk.name}
                            </span>
                            <span className="text-[10px] font-mono">
                              {sk.cost} Khí {sk.consumesTurn ? '• Tốn lượt' : '• Free'}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-300/90 mt-0.5 leading-snug">
                            {sk.shortDesc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-amber-500/30 bg-black/45 p-3.5 text-xs space-y-1.5">
                <div className="font-bold text-amber-200">♟️ Thuần Túy Kỳ Đạo (Cờ Thường)</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Ván cờ tuân thủ 100% luật Cờ Tướng cổ điển — không Thần Thông, chỉ có trí tuệ tính nước để rèn tâm tĩnh và gột rửa Ma Tính.
                </p>
                {activePuzzle && (
                  <p className="text-[11px] text-cyan-200/90 italic pt-1 border-t border-slate-800">
                    “{activePuzzle.storyNote}”
                  </p>
                )}
              </div>
            )}

            {/* Cảnh báo Chiếu Tướng */}
            {(redInCheck || blackInCheck) && match.status === 'playing' && (
              <div className="rounded-xl border border-rose-500/70 bg-rose-950/55 px-3 py-2 text-xs font-bold text-rose-200 animate-pulse">
                {redInCheck
                  ? '⚠️ TƯỚNG ĐỎ ĐANG BỊ CHIẾU — Bắt buộc hóa giải ngay!'
                  : '🔥 Tướng Đen đang bị chiếu!'}
              </div>
            )}

            {/* Nhật ký nước đi */}
            <div className="rounded-xl border border-slate-800 bg-black/50 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                <span>📜 Kỳ Phổ Diễn Biến</span>
                <span className="text-[11px] font-mono text-slate-400">
                  Số nước Đỏ: {match.redMoveCount}
                  {match.maxMoves ? `/${match.maxMoves}` : ''}
                </span>
              </div>
              <div className="max-h-44 overflow-y-auto space-y-1 pr-1 text-[11px]">
                {match.logs.map((line, i) => (
                  <div
                    key={i}
                    className={`rounded px-2 py-1 ${
                      i === 0 ? 'bg-amber-500/15 text-amber-100 font-semibold' : 'text-slate-300 bg-slate-900/50'
                    }`}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // GIAO DIỆN SẢNH THIÊN CƠ KỲ ĐẠO
  // =========================================================================
  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-r from-[#131d19] via-[#0d1514] to-[#1a140b] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl border border-amber-400/50 bg-black/60 flex items-center justify-center shrink-0">
            <KyDaoIcon className="w-9 h-9" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-black gold-text">Thiên Cơ Kỳ Đạo — Chống Brain Rot</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-cyan-400/40 bg-cyan-500/15 text-cyan-200">
                {kyDaoTitle.badge} {kyDaoTitle.title}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Rèn tư duy chiến lược trong giờ nghỉ Pomodoro để ngộ <strong>Đạo Ý</strong> (tăng tỷ lệ Độ Kiếp) và tẩy trừ <strong>Ma Tính</strong>.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs shrink-0">
          <div className="rounded-xl border border-amber-500/30 bg-black/50 px-3 py-1.5">
            <div className="text-[10px] text-slate-400">Đạo Ý Hiện Có</div>
            <div className="font-mono font-black text-amber-300 text-sm">{daoYPoints} ✨</div>
          </div>
          <div className="rounded-xl border border-cyan-500/30 bg-black/50 px-3 py-1.5">
            <div className="text-[10px] text-slate-400">Kỳ Duyên Lệnh</div>
            <div className="font-mono font-black text-cyan-300 text-sm">{chessCharges} 🎫</div>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-black/50 px-3 py-1.5">
            <div className="text-[10px] text-slate-400">Chiến Tích</div>
            <div className="font-mono font-black text-emerald-300 text-sm">
              {profile.chess_wins || 0}W • {profile.chess_puzzles_solved || 0}🧩
            </div>
          </div>
        </div>
      </div>

      {/* Subtabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ai' as const, label: '⚔️ Đấu Kỳ Thủ AI (2 Chế Độ)' },
          { id: 'puzzle' as const, label: '🧩 Trân Lung Tàn Cục (Miễn Phí Lệnh)' },
          { id: 'guide' as const, label: '📜 Luật Tu Tiên & Danh Hiệu Đạo Ý' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl border text-xs font-bold transition ${
              activeTab === tab.id
                ? 'xianxia-tab-active'
                : 'border-slate-800 bg-black/40 text-slate-400 hover:text-amber-100 hover:border-amber-500/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ĐẤU AI (2 OPTION CỜ THƯỜNG & CỜ TU TIÊN) */}
      {activeTab === 'ai' && (
        <div className="space-y-4">
          {savedAiMatch && (
            <div className="rounded-xl border border-emerald-400/60 bg-emerald-950/45 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <strong className="text-emerald-200">♻️ Có 1 ván cờ đang đánh dở!</strong>
                <span className="text-slate-300 ml-2">
                  ({savedAiMatch.mode === 'xianxia' ? 'Cờ Tu Tiên' : 'Cờ Thường'} • Đã đi {savedAiMatch.redMoveCount} nước)
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleResumeSavedMatch}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black transition"
                >
                  ▶️ Tiếp Tục Ván Dở (0 Lệnh)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem(getStorageKeySavedMatch(profile));
                    setSavedAiMatch(null);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-black/50 text-slate-400 hover:text-rose-300"
                >
                  Hủy lưu
                </button>
              </div>
            </div>
          )}

          {/* Option 1 vs Option 2 */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-amber-200">
              Bước 1 — Chọn Thể Thức Kỳ Đạo (2 Option):
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedMode('classic')}
                className={`text-left rounded-2xl border p-4 transition ${
                  selectedMode === 'classic'
                    ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_20px_rgba(245,158,11,0.18)]'
                    : 'border-slate-800 bg-black/40 hover:border-amber-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-amber-200">1. ♟️ Cờ Thường (Thuần Kỳ Đạo)</span>
                  {selectedMode === 'classic' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black">
                      Đang chọn
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  100% luật Cờ Tướng truyền thống. Không kỹ năng, không hiệu ứng đặc biệt — đấu trí thuần túy rèn sự tập trung sâu.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMode('xianxia')}
                className={`text-left rounded-2xl border p-4 transition ${
                  selectedMode === 'xianxia'
                    ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_20px_rgba(34,211,238,0.18)]'
                    : 'border-slate-800 bg-black/40 hover:border-cyan-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-cyan-200">2. ⚡ Cờ Tu Tiên (Thần Thông Đối Xứng)</span>
                  {selectedMode === 'xianxia' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-black">
                      Đang chọn
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Cả <strong>bạn và AI đều tích Linh Khí (0–100)</strong> và dùng chung 3 Thần Thông (Khiên / Băng / Đổi Chỗ, tối đa 2 lần/ván). Tuyệt đối công bằng! (+8 Đạo Ý thưởng thêm khi thắng).
                </p>
              </button>
            </div>
          </div>

          {/* Chọn Kỳ Thủ AI */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-amber-200">Bước 2 — Chọn Kỳ Thủ Giao Đấu:</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {AI_OPPONENTS.map((opp) => {
                const active = selectedDifficulty === opp.id;
                const bonus = selectedMode === 'xianxia' ? 8 : 0;
                const cdUntil = profile.chess_opponent_cooldowns?.[opp.id] || 0;
                const cdLeft = Math.max(0, cdUntil - nowMs);
                const onCooldown = cdLeft > 0;
                return (
                  <button
                    key={opp.id}
                    type="button"
                    onClick={() => setSelectedDifficulty(opp.id)}
                    className={`text-left rounded-2xl border p-4 flex flex-col justify-between transition ${
                      active
                        ? 'border-amber-400 bg-amber-950/35 shadow-[0_0_18px_rgba(245,158,11,0.16)]'
                        : 'border-slate-800 bg-black/40 hover:border-amber-500/35'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-3xl">{opp.avatar}</span>
                          <div>
                            <div className="text-sm font-black text-amber-100">{opp.name}</div>
                            <div className="text-[10px] text-cyan-300">{opp.realmLabel}</div>
                          </div>
                        </div>
                        {onCooldown && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-950/85 border border-amber-400/50 text-[10px] font-mono font-black text-amber-300 shrink-0">
                            ⏳ {formatCooldownMs(cdLeft)}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-300 mt-2.5 leading-relaxed">
                        {opp.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-800 space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-amber-300 font-bold">
                          Thắng: +{opp.winRewardDaoY + bonus} Đạo Ý
                        </span>
                        <span className="text-emerald-300">-{opp.winMaTinhPurify} Ma Tính</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>Thua (≥4 nước): <strong className="text-cyan-300">+{opp.loseConsolationDaoY} Đạo Ý</strong></span>
                        {onCooldown && (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSkipChessCooldown(opp.id);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                handleSkipChessCooldown(opp.id);
                              }
                            }}
                            className="px-2 py-0.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/45 border border-rose-400/55 text-rose-100 font-bold cursor-pointer transition"
                          >
                            ⚡ Bỏ Chờ (1 Lệnh)
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nút Khai Cuộc */}
          {(() => {
            const selCdUntil = profile.chess_opponent_cooldowns?.[selectedDifficulty] || 0;
            const selCdLeft = Math.max(0, selCdUntil - nowMs);
            const selOnCd = selCdLeft > 0;
            const skipTokens = getOwnedBreakthroughItemCount(profile, ARENA_SKIP_ITEM_ID);
            return (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-black/50 p-4">
                <div className="text-xs text-slate-300">
                  <div>
                    🎫 Cần <strong>1 Kỳ Duyên Lệnh</strong> để khai cuộc (Hiện có:{' '}
                    <strong className="text-cyan-300">{chessCharges}</strong> • Khiêu Chiến Lệnh:{' '}
                    <strong className="text-rose-300">{skipTokens}</strong>).
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Mỗi ngày hồi 3 Lệnh miễn phí • Hoàn thành Pomodoro 25p nhận +2 Kỳ Duyên Lệnh &amp; Khiêu Chiến Lệnh!
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {selOnCd && (
                    <button
                      type="button"
                      onClick={() => handleSkipChessCooldown(selectedDifficulty)}
                      className="px-4 py-2.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/60 text-rose-100 font-black text-xs transition"
                    >
                      ⚡ Bỏ Chờ (1 Khiêu Chiến Lệnh)
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={chessCharges <= 0 || selOnCd}
                    onClick={handleStartAiMatch}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 disabled:opacity-40 text-slate-950 font-black text-sm shadow-lg hover:brightness-110 transition"
                  >
                    {selOnCd ? `⏳ Đợi ${formatCooldownMs(selCdLeft)}` : '♟️ Khai Cuộc Ngay (1 Lệnh)'}
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 2: TRÂN LUNG TÀN CỤC */}
      {activeTab === 'puzzle' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/25 px-4 py-2.5 text-xs text-cyan-100">
            🧩 <strong>Trân Lung Tàn Cục:</strong> Mỗi thế cờ đều là bài luyện trí óc chống brain-rot (Đỏ đi trước chiếu bí trong N nước). Giải miễn phí Kỳ Duyên Lệnh — phá giải lần đầu nhận trọn thưởng <strong>Đạo Ý</strong> &amp; tẩy <strong>10 Ma Tính</strong>!
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {XIANGQI_PUZZLES.map((pz, idx) => {
              const solved = Boolean(solvedPuzzles[pz.id]);
              return (
                <div
                  key={pz.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                    solved
                      ? 'border-emerald-500/45 bg-emerald-950/20'
                      : 'border-slate-800 bg-black/45 hover:border-amber-500/45'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Cục #{idx + 1} • {pz.difficulty} ({'★'.repeat(pz.stars)})
                      </span>
                      {solved && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold">
                          ✓ Đã Phá Giải
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-black text-amber-100 mt-1">{pz.title}</h4>
                    <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">{pz.storyNote}</p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-amber-300 font-bold">
                      {pz.maxMoves} nước • +{solved ? 2 : pz.rewardDaoY} Đạo Ý
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStartPuzzle(pz)}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/50 text-amber-100 text-xs font-bold transition"
                    >
                      {solved ? 'Ôn Lại' : 'Phá Cục'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: LUẬT & DANH HIỆU */}
      {activeTab === 'guide' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-2xl border border-amber-500/30 bg-black/45 p-4 space-y-2.5">
            <h4 className="text-sm font-black text-amber-200">⚡ Cách Hoạt Động Của Đạo Ý &amp; Luật Công Bằng</h4>
            <ul className="space-y-1.5 text-slate-300 list-disc pl-4 leading-relaxed">
              <li>
                <strong>Dùng Đạo Ý tăng tỷ lệ Độ Kiếp:</strong> Khi chuẩn bị Đột Phá Đại Cảnh Giới, bạn có thể tiêu <strong className="text-amber-200">20 / 40 / 60 Đạo Ý</strong> để cộng thêm <strong className="text-emerald-300">+5% / +10% / +15%</strong> tỷ lệ thành công!
              </li>
              <li>
                <strong>Công bằng trong Cờ Tu Tiên:</strong> Cả người chơi và AI đều khởi đầu với 25 Linh Khí, tối đa 2 lần dùng Thần Thông mỗi ván, và dùng chung 3 chiêu thức (Khiên / Băng / Đổi Chỗ). Không có chuyện gian lận một chiều.
              </li>
              <li>
                <strong>Chống sa đà (Anti-Brain-Rot):</strong> Giới hạn 3 Kỳ Duyên Lệnh miễn phí/ngày. Muốn đánh thêm với AI phải hoàn thành phiên tập trung Pomodoro 25 phút (+2 Lệnh/phiên).
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-cyan-500/30 bg-black/45 p-4 space-y-2.5">
            <h4 className="text-sm font-black text-cyan-200">
              👑 Thang Danh Hiệu Kỳ Đạo (Tổng Đạo Ý Đã Ngộ: {totalDaoY})
            </h4>
            <div className="space-y-1.5">
              {KY_DAO_TITLES.map((t) => {
                const unlocked = totalDaoY >= t.minDaoY;
                return (
                  <div
                    key={t.title}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                      unlocked
                        ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-100'
                        : 'border-slate-800 bg-slate-950/50 text-slate-500'
                    }`}
                  >
                    <span className="font-bold">
                      {t.badge} {t.title}
                    </span>
                    <span className="font-mono text-[11px]">
                      {unlocked ? 'Đã mở khóa' : `Cần ${t.minDaoY} Tổng Đạo Ý`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
