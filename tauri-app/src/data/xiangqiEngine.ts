export type PieceSide = 'red' | 'black';
export type PieceType = 'K' | 'A' | 'E' | 'H' | 'R' | 'C' | 'P';
export type ChessMode = 'classic' | 'xianxia';
export type AiDifficulty = 'novice' | 'adept' | 'master';
export type XianxiaSkillId = 'shield' | 'freeze' | 'swap';

export interface XiangqiPiece {
  id: string;
  side: PieceSide;
  type: PieceType;
}

export type XiangqiBoard = (XiangqiPiece | null)[][];

export interface Coord {
  r: number;
  c: number;
}

export interface XiangqiMove {
  from: Coord;
  to: Coord;
  captured?: XiangqiPiece | null;
}

export interface XiangqiRuleModifiers {
  frozenIds?: Set<string>;
  shieldedIds?: Set<string>;
}

export interface XianxiaSkillDef {
  id: XianxiaSkillId;
  name: string;
  icon: string;
  cost: number;
  consumesTurn: boolean;
  shortDesc: string;
}

export interface AiOpponentDef {
  id: AiDifficulty;
  name: string;
  title: string;
  avatar: string;
  realmLabel: string;
  description: string;
  winRewardDaoY: number;
  loseConsolationDaoY: number;
  winMaTinhPurify: number;
  depth: number;
}

export interface XiangqiPuzzleDef {
  id: string;
  title: string;
  difficulty: 'Nhập Môn' | 'Tinh Anh' | 'Tuyệt Thế';
  stars: number;
  maxMoves: number;
  hint: string;
  storyNote: string;
  rewardDaoY: number;
  pieces: Array<{ r: number; c: number; side: PieceSide; type: PieceType }>;
}

export interface KyDaoTitleInfo {
  title: string;
  badge: string;
  minDaoY: number;
  nextTitle?: string;
  nextMinDaoY?: number;
}

export const XIANXIA_SKILLS: XianxiaSkillDef[] = [
  {
    id: 'shield',
    name: 'Huyền Giáp Kim Thân',
    icon: '🛡️',
    cost: 100,
    consumesTurn: false,
    shortDesc: 'Bảo vệ 1 quân ta (trừ Tướng) miễn bị ăn trong 1 lượt địch. Không tốn lượt đi.',
  },
  {
    id: 'freeze',
    name: 'Hàn Băng Phong Ấn',
    icon: '❄️',
    cost: 100,
    consumesTurn: false,
    shortDesc: 'Đóng băng 1 quân địch (trừ Tướng) trong 1 lượt (không thể đi và cũng không thể bị ăn). Cấm dùng khi đang bị chiếu.',
  },
  {
    id: 'swap',
    name: 'Di Tinh Hoán Đấu',
    icon: '☯️',
    cost: 100,
    consumesTurn: true,
    shortDesc: 'Hoán đổi vị trí 2 quân Sĩ / Tượng / Tốt của ta (không làm hở Tướng). Tính là 1 nước đi.',
  },
];

export const AI_OPPONENTS: AiOpponentDef[] = [
  {
    id: 'novice',
    name: 'Mặc Ngọc Đồng Tử',
    title: 'Kỳ Đồng Thanh Vân Tông',
    avatar: '🧒',
    realmLabel: 'Luyện Khí • Kỳ Sĩ Nhập Môn',
    description: 'Lối đánh trực diện, phù hợp luyện tập phản xạ tính nước và rèn tâm tĩnh.',
    winRewardDaoY: 24,
    loseConsolationDaoY: 10,
    winMaTinhPurify: 8,
    depth: 2,
  },
  {
    id: 'adept',
    name: 'Thanh Phong Cư Sĩ',
    title: 'Kỳ Đạo Chấp Pháp Giả',
    avatar: '🧙‍♂️',
    realmLabel: 'Kim Đan • Kỳ Đạo Tông Sư',
    description: 'Biết phối hợp Xe Pháo Mã, đọc trước 3 bước và dùng thần thông hợp lý.',
    winRewardDaoY: 40,
    loseConsolationDaoY: 16,
    winMaTinhPurify: 12,
    depth: 3,
  },
  {
    id: 'master',
    name: 'Huyền Cơ Đạo Tôn',
    title: 'Thiên Cơ Các Chủ',
    avatar: '🌌',
    realmLabel: 'Đại Thừa • Kỳ Thánh Vô Song',
    description: 'Sát phạt quyết đoán, ưu tiên chiếu sát và tính toán công thủ toàn diện.',
    winRewardDaoY: 65,
    loseConsolationDaoY: 24,
    winMaTinhPurify: 18,
    depth: 3,
  },
];

export const KY_DAO_TITLES: KyDaoTitleInfo[] = [
  { title: 'Kỳ Đạo Sơ Nhập', badge: '🪨', minDaoY: 0 },
  { title: 'Tĩnh Tâm Kỳ Sĩ', badge: '🎋', minDaoY: 40 },
  { title: 'Thiên Cơ Mưu Sĩ', badge: '📜', minDaoY: 120 },
  { title: 'Trân Lung Phá Cục Giả', badge: '💎', minDaoY: 260 },
  { title: 'Thiên Địa Kỳ Tôn', badge: '👑', minDaoY: 500 },
];

export function getKyDaoTitle(totalDaoY: number = 0): KyDaoTitleInfo {
  let current = KY_DAO_TITLES[0];
  let next: KyDaoTitleInfo | undefined;
  for (let i = 0; i < KY_DAO_TITLES.length; i++) {
    if (totalDaoY >= KY_DAO_TITLES[i].minDaoY) {
      current = KY_DAO_TITLES[i];
      next = KY_DAO_TITLES[i + 1];
    }
  }
  return {
    ...current,
    nextTitle: next?.title,
    nextMinDaoY: next?.minDaoY,
  };
}

export function getPieceLabel(piece: XiangqiPiece): string {
  if (piece.side === 'red') {
    switch (piece.type) {
      case 'K': return '帥';
      case 'A': return '仕';
      case 'E': return '相';
      case 'H': return '傌';
      case 'R': return '俥';
      case 'C': return '炮';
      case 'P': return '兵';
    }
  }
  switch (piece.type) {
    case 'K': return '將';
    case 'A': return '士';
    case 'E': return '象';
    case 'H': return '馬';
    case 'R': return '車';
    case 'C': return '砲';
    case 'P': return '卒';
  }
}

export function getPieceNameVi(type: PieceType): string {
  switch (type) {
    case 'K': return 'Tướng';
    case 'A': return 'Sĩ';
    case 'E': return 'Tượng';
    case 'H': return 'Mã';
    case 'R': return 'Xe';
    case 'C': return 'Pháo';
    case 'P': return 'Tốt';
  }
}

export function cloneBoard(board: XiangqiBoard): XiangqiBoard {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function createEmptyBoard(): XiangqiBoard {
  return Array.from({ length: 10 }, () => Array.from({ length: 9 }, () => null));
}

export function createInitialBoard(): XiangqiBoard {
  const b = createEmptyBoard();
  const backRow: PieceType[] = ['R', 'H', 'E', 'A', 'K', 'A', 'E', 'H', 'R'];

  backRow.forEach((t, c) => {
    b[0][c] = { id: `b_${t}_${c}`, side: 'black', type: t };
    b[9][c] = { id: `r_${t}_${c}`, side: 'red', type: t };
  });

  b[2][1] = { id: 'b_C_1', side: 'black', type: 'C' };
  b[2][7] = { id: 'b_C_7', side: 'black', type: 'C' };
  b[7][1] = { id: 'r_C_1', side: 'red', type: 'C' };
  b[7][7] = { id: 'r_C_7', side: 'red', type: 'C' };

  [0, 2, 4, 6, 8].forEach((c) => {
    b[3][c] = { id: `b_P_${c}`, side: 'black', type: 'P' };
    b[6][c] = { id: `r_P_${c}`, side: 'red', type: 'P' };
  });

  return b;
}

export function createBoardFromPuzzle(puzzle: XiangqiPuzzleDef): XiangqiBoard {
  const b = createEmptyBoard();
  puzzle.pieces.forEach((p, idx) => {
    b[p.r][p.c] = {
      id: `${p.side}_${p.type}_${idx}`,
      side: p.side,
      type: p.type,
    };
  });
  return b;
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 10 && c >= 0 && c < 9;
}

function inPalace(r: number, c: number, side: PieceSide): boolean {
  if (c < 3 || c > 5) return false;
  return side === 'red' ? r >= 7 && r <= 9 : r >= 0 && r <= 2;
}

function inOwnHalf(r: number, side: PieceSide): boolean {
  return side === 'red' ? r >= 5 : r <= 4;
}

export function findKing(board: XiangqiBoard, side: PieceSide): Coord | null {
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.side === side && p.type === 'K') {
        return { r, c };
      }
    }
  }
  return null;
}

export function areKingsFacing(board: XiangqiBoard): boolean {
  const rk = findKing(board, 'red');
  const bk = findKing(board, 'black');
  if (!rk || !bk || rk.c !== bk.c) return false;
  const minR = Math.min(rk.r, bk.r);
  const maxR = Math.max(rk.r, bk.r);
  for (let r = minR + 1; r < maxR; r++) {
    if (board[r][rk.c] !== null) return false;
  }
  return true;
}

function isProtectedTarget(piece: XiangqiPiece | null, mods?: XiangqiRuleModifiers): boolean {
  if (!piece) return false;
  if (mods?.frozenIds?.has(piece.id)) return true;
  if (mods?.shieldedIds?.has(piece.id)) return true;
  return false;
}

/** Sinh các nước đi thô (chưa lọc tự chiếu / hở Tướng). */
export function getPseudoLegalMovesForPiece(
  board: XiangqiBoard,
  from: Coord,
  mods?: XiangqiRuleModifiers
): Coord[] {
  const piece = board[from.r][from.c];
  if (!piece) return [];
  if (mods?.frozenIds?.has(piece.id)) return [];

  const { r, c } = from;
  const side = piece.side;
  const res: Coord[] = [];

  const canLand = (nr: number, nc: number): boolean => {
    if (!inBounds(nr, nc)) return false;
    const target = board[nr][nc];
    if (!target) return true;
    if (target.side === side) return false;
    return !isProtectedTarget(target, mods);
  };

  switch (piece.type) {
    case 'K': {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (inPalace(nr, nc, side) && canLand(nr, nc)) {
          res.push({ r: nr, c: nc });
        }
      }
      break;
    }
    case 'A': {
      const dirs = [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (inPalace(nr, nc, side) && canLand(nr, nc)) {
          res.push({ r: nr, c: nc });
        }
      }
      break;
    }
    case 'E': {
      const dirs = [
        [-2, -2],
        [-2, 2],
        [2, -2],
        [2, 2],
      ];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        const er = r + dr / 2;
        const ec = c + dc / 2;
        if (inBounds(nr, nc) && inOwnHalf(nr, side) && board[er][ec] === null && canLand(nr, nc)) {
          res.push({ r: nr, c: nc });
        }
      }
      break;
    }
    case 'H': {
      const steps: Array<[number, number, number, number]> = [
        [-2, -1, -1, 0],
        [-2, 1, -1, 0],
        [2, -1, 1, 0],
        [2, 1, 1, 0],
        [-1, -2, 0, -1],
        [1, -2, 0, -1],
        [-1, 2, 0, 1],
        [1, 2, 0, 1],
      ];
      for (const [dr, dc, lr, lc] of steps) {
        const nr = r + dr;
        const nc = c + dc;
        const legR = r + lr;
        const legC = c + lc;
        if (inBounds(nr, nc) && board[legR][legC] === null && canLand(nr, nc)) {
          res.push({ r: nr, c: nc });
        }
      }
      break;
    }
    case 'R': {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          const target = board[nr][nc];
          if (!target) {
            res.push({ r: nr, c: nc });
          } else {
            if (target.side !== side && !isProtectedTarget(target, mods)) {
              res.push({ r: nr, c: nc });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }
    case 'C': {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        let jumped = false;
        while (inBounds(nr, nc)) {
          const target = board[nr][nc];
          if (!jumped) {
            if (!target) {
              res.push({ r: nr, c: nc });
            } else {
              jumped = true;
            }
          } else if (target) {
            if (target.side !== side && !isProtectedTarget(target, mods)) {
              res.push({ r: nr, c: nc });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }
    case 'P': {
      const forward = side === 'red' ? -1 : 1;
      if (canLand(r + forward, c)) {
        res.push({ r: r + forward, c });
      }
      const crossedRiver = side === 'red' ? r <= 4 : r >= 5;
      if (crossedRiver) {
        if (canLand(r, c - 1)) res.push({ r, c: c - 1 });
        if (canLand(r, c + 1)) res.push({ r, c: c + 1 });
      }
      break;
    }
  }

  return res;
}

/** Kiểm tra Tướng của `side` có đang bị quân địch chiếu hay không (bỏ qua quân địch bị đóng băng). */
export function isInCheck(
  board: XiangqiBoard,
  side: PieceSide,
  frozenIds?: Set<string>
): boolean {
  if (areKingsFacing(board)) return true;
  const king = findKing(board, side);
  if (!king) return true;
  const opp: PieceSide = side === 'red' ? 'black' : 'red';

  // Kiểm tra các quân tấn công trực tiếp vào vị trí Tướng
  // Lưu ý: Tướng không bao giờ có shield hay freeze nên không cần lọc target protection
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p || p.side !== opp) continue;
      if (frozenIds?.has(p.id)) continue;
      if (p.type === 'K') continue; // Đối mặt đã kiểm tra qua areKingsFacing
      const moves = getPseudoLegalMovesForPiece(board, { r, c }, { frozenIds });
      if (moves.some((m) => m.r === king.r && m.c === king.c)) {
        return true;
      }
    }
  }
  return false;
}

export function applyMoveOnBoard(board: XiangqiBoard, move: XiangqiMove): XiangqiBoard {
  const next = cloneBoard(board);
  next[move.to.r][move.to.c] = next[move.from.r][move.from.c];
  next[move.from.r][move.from.c] = null;
  return next;
}

export function getLegalMovesForPiece(
  board: XiangqiBoard,
  from: Coord,
  mods?: XiangqiRuleModifiers
): Coord[] {
  const piece = board[from.r][from.c];
  if (!piece) return [];
  const pseudo = getPseudoLegalMovesForPiece(board, from, mods);
  return pseudo.filter((to) => {
    const next = applyMoveOnBoard(board, { from, to });
    return !isInCheck(next, piece.side, mods?.frozenIds);
  });
}

export function getAllLegalMoves(
  board: XiangqiBoard,
  side: PieceSide,
  mods?: XiangqiRuleModifiers
): XiangqiMove[] {
  const moves: XiangqiMove[] = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p || p.side !== side) continue;
      const targets = getLegalMovesForPiece(board, { r, c }, mods);
      for (const to of targets) {
        moves.push({
          from: { r, c },
          to,
          captured: board[to.r][to.c],
        });
      }
    }
  }
  return moves;
}

export function hasAnyLegalMove(
  board: XiangqiBoard,
  side: PieceSide,
  mods?: XiangqiRuleModifiers
): boolean {
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p || p.side !== side) continue;
      if (getLegalMovesForPiece(board, { r, c }, mods).length > 0) {
        return true;
      }
    }
  }
  return false;
}

export function canSwapPieces(
  board: XiangqiBoard,
  side: PieceSide,
  a: Coord,
  b: Coord,
  frozenIds?: Set<string>
): boolean {
  if (a.r === b.r && a.c === b.c) return false;
  const pa = board[a.r][a.c];
  const pb = board[b.r][b.c];
  if (!pa || !pb || pa.side !== side || pb.side !== side) return false;
  if (frozenIds?.has(pa.id) || frozenIds?.has(pb.id)) return false;
  const allowed: PieceType[] = ['P', 'A', 'E'];
  if (!allowed.includes(pa.type) || !allowed.includes(pb.type)) return false;

  // Luật giữ nguyên ràng buộc vùng Tượng / Sĩ
  if (pa.type === 'A' && !inPalace(b.r, b.c, side)) return false;
  if (pb.type === 'A' && !inPalace(a.r, a.c, side)) return false;
  if (pa.type === 'E' && !inOwnHalf(b.r, side)) return false;
  if (pb.type === 'E' && !inOwnHalf(a.r, side)) return false;

  const next = cloneBoard(board);
  next[a.r][a.c] = pb;
  next[b.r][b.c] = pa;
  return !isInCheck(next, side, frozenIds);
}

export function canFreezePiece(
  board: XiangqiBoard,
  casterSide: PieceSide,
  targetPiece: XiangqiPiece,
  existingMods?: XiangqiRuleModifiers
): boolean {
  const opp: PieceSide = casterSide === 'red' ? 'black' : 'red';
  if (targetPiece.side !== opp || targetPiece.type === 'K') return false;
  if (isInCheck(board, casterSide, existingMods?.frozenIds)) return false;
  if (existingMods?.frozenIds?.has(targetPiece.id)) return false;

  // Không cho đóng băng nếu làm đối thủ hết sạch nước đi khi không bị chiếu (tránh ép hòa/thắng phi thể thao)
  const nextFrozen = new Set(existingMods?.frozenIds || []);
  nextFrozen.add(targetPiece.id);
  const oppInCheck = isInCheck(board, opp, nextFrozen);
  if (!oppInCheck) {
    const oppMoves = hasAnyLegalMove(board, opp, {
      frozenIds: nextFrozen,
      shieldedIds: existingMods?.shieldedIds,
    });
    if (!oppMoves) return false;
  }
  return true;
}

// =========================================================================
// LƯỢNG GIÁ BÀN CỜ & MINIMAX ALPHA-BETA AI
// =========================================================================

const BASE_PIECE_VALUE: Record<PieceType, number> = {
  K: 10000,
  R: 900,
  H: 420,
  C: 450,
  E: 200,
  A: 200,
  P: 100,
};

// Bảng điểm vị trí cho quân Đỏ (hàng 0..9 từ trên xuống dưới). Đen dùng 9 - r.
const PAWN_PST_RED: number[][] = [
  [9, 9, 9, 11, 13, 11, 9, 9, 9],
  [19, 24, 34, 42, 44, 42, 34, 24, 19],
  [19, 24, 32, 37, 37, 37, 32, 24, 19],
  [19, 23, 27, 29, 30, 29, 27, 23, 19],
  [14, 18, 20, 27, 29, 27, 20, 18, 14],
  [7, 0, 13, 0, 16, 0, 13, 0, 7],
  [7, 0, 7, 0, 15, 0, 7, 0, 7],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
];

const HORSE_PST_RED: number[][] = [
  [4, 8, 16, 12, 4, 12, 16, 8, 4],
  [4, 10, 28, 16, 8, 16, 28, 10, 4],
  [12, 14, 16, 20, 18, 20, 16, 14, 12],
  [8, 24, 18, 24, 20, 24, 18, 24, 8],
  [12, 16, 16, 20, 22, 20, 16, 16, 12],
  [2, 12, 16, 18, 16, 18, 16, 12, 2],
  [4, 10, 14, 12, 12, 12, 14, 10, 4],
  [4, 6, 12, 8, 10, 8, 12, 6, 4],
  [0, 2, 4, 4, -2, 4, 4, 2, 0],
  [0, -4, 0, 0, 0, 0, 0, -4, 0],
];

const ROOK_PST_RED: number[][] = [
  [14, 14, 12, 18, 16, 18, 12, 14, 14],
  [16, 20, 18, 24, 26, 24, 18, 20, 16],
  [12, 12, 12, 18, 18, 18, 12, 12, 12],
  [12, 18, 16, 22, 22, 22, 16, 18, 12],
  [12, 14, 12, 18, 18, 18, 12, 14, 12],
  [12, 16, 14, 20, 20, 20, 14, 16, 12],
  [6, 10, 8, 14, 14, 14, 8, 10, 6],
  [4, 8, 6, 14, 12, 14, 6, 8, 4],
  [8, 4, 8, 16, 8, 16, 8, 4, 8],
  [-2, 10, 6, 14, 12, 14, 6, 10, -2],
];

const CANNON_PST_RED: number[][] = [
  [6, 4, 0, -10, -12, -10, 0, 4, 6],
  [2, 2, 0, -4, -14, -4, 0, 2, 2],
  [2, 2, 0, -10, -8, -10, 0, 2, 2],
  [0, 0, -2, 4, 10, 4, -2, 0, 0],
  [0, 0, 0, 2, 8, 2, 0, 0, 0],
  [-2, 0, 4, 2, 6, 2, 4, 0, -2],
  [0, 0, 0, 2, 4, 2, 0, 0, 0],
  [4, 0, 8, 6, 10, 6, 8, 0, 4],
  [0, 2, 4, 6, 6, 6, 4, 2, 0],
  [0, 0, 2, 6, 6, 6, 2, 0, 0],
];

function getPieceScore(piece: XiangqiPiece, r: number, c: number): number {
  const rr = piece.side === 'red' ? r : 9 - r;
  let pos = 0;
  switch (piece.type) {
    case 'P':
      pos = PAWN_PST_RED[rr][c];
      break;
    case 'H':
      pos = HORSE_PST_RED[rr][c];
      break;
    case 'R':
      pos = ROOK_PST_RED[rr][c];
      break;
    case 'C':
      pos = CANNON_PST_RED[rr][c];
      break;
    default:
      pos = 0;
  }
  return BASE_PIECE_VALUE[piece.type] + pos;
}

/** Đánh giá thế cờ theo góc nhìn quân Đen (Black dương, Red âm). */
export function evaluateBoardForBlack(board: XiangqiBoard): number {
  let score = 0;
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p) continue;
      const val = getPieceScore(p, r, c);
      score += p.side === 'black' ? val : -val;
    }
  }
  return score;
}

function orderMoves(board: XiangqiBoard, moves: XiangqiMove[]): XiangqiMove[] {
  return moves.sort((a, b) => {
    const capA = a.captured ? BASE_PIECE_VALUE[a.captured.type] : 0;
    const capB = b.captured ? BASE_PIECE_VALUE[b.captured.type] : 0;
    const attA = board[a.from.r][a.from.c];
    const attB = board[b.from.r][b.from.c];
    const scoreA = capA > 0 ? capA * 10 - (attA ? BASE_PIECE_VALUE[attA.type] : 0) : 0;
    const scoreB = capB > 0 ? capB * 10 - (attB ? BASE_PIECE_VALUE[attB.type] : 0) : 0;
    return scoreB - scoreA;
  });
}

function minimaxBlack(
  board: XiangqiBoard,
  depth: number,
  alpha: number,
  beta: number,
  maximizingBlack: boolean,
  mods?: XiangqiRuleModifiers,
  budget?: { nodes: number; limit: number }
): number {
  if (budget) {
    budget.nodes++;
    if (budget.nodes >= budget.limit) {
      return evaluateBoardForBlack(board);
    }
  }

  const side: PieceSide = maximizingBlack ? 'black' : 'red';
  const moves = getAllLegalMoves(board, side, mods);
  if (moves.length === 0) {
    // Hết nước đi -> thua
    return maximizingBlack ? -50000 - depth * 100 : 50000 + depth * 100;
  }
  if (depth <= 0) {
    return evaluateBoardForBlack(board);
  }

  const ordered = orderMoves(board, moves);
  // Khi budget sắp cạn ở tầng sâu, giữ tối đa 22 nhánh mạnh nhất để UI mượt mà
  const sliceMoves = depth >= 2 && ordered.length > 26 ? ordered.slice(0, 26) : ordered;

  if (maximizingBlack) {
    let best = -Infinity;
    for (const mv of sliceMoves) {
      const next = applyMoveOnBoard(board, mv);
      const val = minimaxBlack(next, depth - 1, alpha, beta, false, mods, budget);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  }

  let best = Infinity;
  for (const mv of sliceMoves) {
    const next = applyMoveOnBoard(board, mv);
    const val = minimaxBlack(next, depth - 1, alpha, beta, true, mods, budget);
    if (val < best) best = val;
    if (best < beta) beta = best;
    if (beta <= alpha) break;
  }
  return best;
}

export function chooseAiMove(
  board: XiangqiBoard,
  difficulty: AiDifficulty,
  mods?: XiangqiRuleModifiers
): XiangqiMove | null {
  const moves = orderMoves(board, getAllLegalMoves(board, 'black', mods));
  if (moves.length === 0) return null;

  const depth = difficulty === 'novice' ? 2 : 3;
  const nodeLimit = difficulty === 'master' ? 14000 : difficulty === 'adept' ? 7500 : 3000;
  const budget = { nodes: 0, limit: nodeLimit };

  const scored: Array<{ mv: XiangqiMove; score: number }> = [];
  let alpha = -Infinity;
  const beta = Infinity;

  for (const mv of moves) {
    const next = applyMoveOnBoard(board, mv);
    let score = minimaxBlack(next, depth - 1, alpha, beta, false, mods, budget);
    if (difficulty === 'master' && isInCheck(next, 'red', mods?.frozenIds)) {
      score += 25;
    }
    scored.push({ mv, score });
    if (score > alpha) alpha = score;
  }

  scored.sort((a, b) => b.score - a.score);
  if (difficulty === 'novice' && scored.length >= 2 && scored[0].score - scored[1].score < 60) {
    return Math.random() < 0.35 ? scored[1].mv : scored[0].mv;
  }
  return scored[0].mv;
}

// =========================================================================
// THẦN THÔNG AI ĐỐI XỨNG (CHẾ ĐỘ CỜ TU TIÊN)
// =========================================================================

export type AiSkillDecision =
  | { skill: 'freeze'; target: Coord; piece: XiangqiPiece; logText: string }
  | { skill: 'shield'; target: Coord; piece: XiangqiPiece; logText: string }
  | { skill: 'swap'; from: Coord; to: Coord; logText: string };

export function chooseAiSkillAction(
  board: XiangqiBoard,
  difficulty: AiDifficulty,
  blackQi: number,
  blackSkillsLeft: number,
  mods?: XiangqiRuleModifiers
): AiSkillDecision | null {
  if (blackQi < 100 || blackSkillsLeft <= 0) return null;
  if (isInCheck(board, 'black', mods?.frozenIds)) return null;

  // 1. Kiểm tra xem quân giá trị cao của Đen có đang bị Đỏ nhắm ăn trực tiếp không -> dùng Khiên bảo vệ
  const redMoves = getAllLegalMoves(board, 'red', mods);
  const threatenedBlack: Array<{ coord: Coord; piece: XiangqiPiece; value: number }> = [];
  for (const rm of redMoves) {
    const target = rm.captured;
    if (!target || target.side !== 'black' || target.type === 'K') continue;
    if (mods?.shieldedIds?.has(target.id) || mods?.frozenIds?.has(target.id)) continue;
    threatenedBlack.push({
      coord: rm.to,
      piece: target,
      value: BASE_PIECE_VALUE[target.type],
    });
  }
  threatenedBlack.sort((a, b) => b.value - a.value);
  if (threatenedBlack.length > 0 && threatenedBlack[0].value >= 400) {
    const t = threatenedBlack[0];
    return {
      skill: 'shield',
      target: t.coord,
      piece: t.piece,
      logText: `🛡️ Đối thủ thi triển Huyền Giáp Kim Thân lên ${getPieceNameVi(t.piece.type)} (${getPieceLabel(t.piece)})!`,
    };
  }

  // 2. Tìm quân mạnh nhất của Đỏ có thể đóng băng hợp lệ (Xe / Pháo / Mã tiến sát)
  const redTargets: Array<{ coord: Coord; piece: XiangqiPiece; priority: number }> = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p || p.side !== 'red' || p.type === 'K') continue;
      if (!canFreezePiece(board, 'black', p, mods)) continue;
      const attackBonus = r <= 4 ? 120 : 0;
      redTargets.push({
        coord: { r, c },
        piece: p,
        priority: BASE_PIECE_VALUE[p.type] + attackBonus,
      });
    }
  }
  redTargets.sort((a, b) => b.priority - a.priority);
  if (redTargets.length > 0 && (difficulty !== 'novice' || Math.random() < 0.7)) {
    const pick = redTargets[0];
    return {
      skill: 'freeze',
      target: pick.coord,
      piece: pick.piece,
      logText: `❄️ Đối thủ thi triển Hàn Băng Phong Ấn lên ${getPieceNameVi(pick.piece.type)} Đỏ (${getPieceLabel(pick.piece)})!`,
    };
  }

  // 3. Nếu cần đổi chỗ chiến thuật cho Tốt qua sông
  const swapCandidates: Coord[] = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.side === 'black' && (p.type === 'P' || p.type === 'A' || p.type === 'E')) {
        swapCandidates.push({ r, c });
      }
    }
  }
  let bestSwap: { a: Coord; b: Coord; gain: number } | null = null;
  const baseEval = evaluateBoardForBlack(board);
  for (let i = 0; i < swapCandidates.length; i++) {
    for (let j = i + 1; j < swapCandidates.length; j++) {
      const a = swapCandidates[i];
      const b = swapCandidates[j];
      if (!canSwapPieces(board, 'black', a, b, mods?.frozenIds)) continue;
      const next = cloneBoard(board);
      const tmp = next[a.r][a.c];
      next[a.r][a.c] = next[b.r][b.c];
      next[b.r][b.c] = tmp;
      const gain = evaluateBoardForBlack(next) - baseEval;
      if (gain > 20 && (!bestSwap || gain > bestSwap.gain)) {
        bestSwap = { a, b, gain };
      }
    }
  }
  if (bestSwap) {
    return {
      skill: 'swap',
      from: bestSwap.a,
      to: bestSwap.b,
      logText: `☯️ Đối thủ thi triển Di Tinh Hoán Đấu hoán chuyển trận hình!`,
    };
  }

  return null;
}

// =========================================================================
// 6 TRÂN LUNG TÀN CỤC (ENDGAME PUZZLES - ĐỎ ĐI TRƯỚC SÁT TRONG N NƯỚC)
// =========================================================================

export const XIANGQI_PUZZLES: XiangqiPuzzleDef[] = [
  {
    id: 'puzzle_song_xa_thiet_mon',
    title: 'Song Xa Khóa Cung',
    difficulty: 'Nhập Môn',
    stars: 1,
    maxMoves: 2,
    hint: 'Dùng Xe ở (2,0) xuống thẳng đáy chiếu rút Tướng Đen ra hàng 1, sau đó Xe kia cặp sườn chiếu bí!',
    storyNote: 'Thế cờ nhập môn tại Ngoại Môn Tàng Thư Các: hai thanh trọng kiếm hợp bích không cho Tướng địch đường thoái.',
    rewardDaoY: 14,
    pieces: [
      { r: 0, c: 3, side: 'black', type: 'K' },
      { r: 0, c: 4, side: 'black', type: 'A' },
      { r: 1, c: 4, side: 'black', type: 'A' },
      { r: 5, c: 7, side: 'black', type: 'P' },
      { r: 2, c: 0, side: 'red', type: 'R' },
      { r: 3, c: 1, side: 'red', type: 'R' },
      { r: 3, c: 5, side: 'red', type: 'H' },
      { r: 9, c: 4, side: 'red', type: 'K' },
    ],
  },
  {
    id: 'puzzle_bach_ma_hien_de',
    title: 'Bạch Mã Hiện Đề',
    difficulty: 'Nhập Môn',
    stars: 1,
    maxMoves: 2,
    hint: 'Đẩy Xe phá thẳng lộ 4 tạo chiếu để ép Tướng Đen lộ mặt, rồi tung Mã góc (2,3) hoặc Xe sát cục!',
    storyNote: 'Kinh điển Ngọa Tào / Điểm Tướng: chỉ một nước nhảy Mã linh hoạt đủ định càn khôn.',
    rewardDaoY: 16,
    pieces: [
      { r: 0, c: 4, side: 'black', type: 'K' },
      { r: 0, c: 3, side: 'black', type: 'A' },
      { r: 1, c: 4, side: 'black', type: 'A' },
      { r: 4, c: 1, side: 'black', type: 'P' },
      { r: 2, c: 0, side: 'red', type: 'R' },
      { r: 2, c: 6, side: 'red', type: 'H' },
      { r: 3, c: 3, side: 'red', type: 'P' },
      { r: 9, c: 4, side: 'red', type: 'K' },
    ],
  },
  {
    id: 'puzzle_phao_trong_trung_cung',
    title: 'Pháo Khóa Trung Cung',
    difficulty: 'Tinh Anh',
    stars: 2,
    maxMoves: 2,
    hint: 'Pháo trung lộ (6,5) sẵn sàng làm ngòi: đưa Xe (3,5) né sang chiếu hoặc phối hợp Xe (3,1) đánh thẳng cung Đen!',
    storyNote: 'Song Xe kết hợp Pháo trung lộ khóa chặt Sĩ tượng, không kẽ hở thoái lui.',
    rewardDaoY: 20,
    pieces: [
      { r: 0, c: 4, side: 'black', type: 'K' },
      { r: 0, c: 3, side: 'black', type: 'A' },
      { r: 1, c: 4, side: 'black', type: 'A' },
      { r: 3, c: 2, side: 'black', type: 'H' },
      { r: 5, c: 4, side: 'red', type: 'C' },
      { r: 2, c: 4, side: 'red', type: 'R' },
      { r: 2, c: 0, side: 'red', type: 'R' },
      { r: 9, c: 5, side: 'red', type: 'K' },
    ],
  },
  {
    id: 'puzzle_ma_hau_phao',
    title: 'Mã Hậu Pháo Uyên Ương',
    difficulty: 'Tinh Anh',
    stars: 2,
    maxMoves: 2,
    hint: 'Nhảy Mã áp sát cung hoặc đưa Pháo ngang chiếu rút, phối hợp Xe cánh trái dứt điểm gọn gàng.',
    storyNote: 'Mã khóa chân Tướng, Pháo nã từ hậu phương — không kẽ hở nào cho Tướng địch trốn chạy.',
    rewardDaoY: 24,
    pieces: [
      { r: 0, c: 4, side: 'black', type: 'K' },
      { r: 0, c: 3, side: 'black', type: 'A' },
      { r: 1, c: 4, side: 'black', type: 'A' },
      { r: 4, c: 1, side: 'black', type: 'P' },
      { r: 4, c: 3, side: 'red', type: 'H' },
      { r: 1, c: 7, side: 'red', type: 'C' },
      { r: 2, c: 0, side: 'red', type: 'R' },
      { r: 9, c: 5, side: 'red', type: 'K' },
    ],
  },
  {
    id: 'puzzle_thiet_mon_thuyen',
    title: 'Thiết Môn Thuyên Chốt Lộ',
    difficulty: 'Tuyệt Thế',
    stars: 3,
    maxMoves: 3,
    hint: 'Tướng Đỏ giữ chặt trục giữa làm chỗ dựa; dùng Xe (3,5) né sang cánh phải chiếu để Pháo trung lộ mở đường sát!',
    storyNote: 'Thế Thiết Môn Thuyên trứ danh: Tướng Đỏ đứng giữ trung lộ như chốt cửa sắt khóa chặt cung địch.',
    rewardDaoY: 28,
    pieces: [
      { r: 0, c: 5, side: 'black', type: 'K' },
      { r: 1, c: 4, side: 'black', type: 'A' },
      { r: 4, c: 0, side: 'black', type: 'P' },
      { r: 5, c: 4, side: 'red', type: 'C' },
      { r: 2, c: 4, side: 'red', type: 'R' },
      { r: 2, c: 6, side: 'red', type: 'R' },
      { r: 9, c: 4, side: 'red', type: 'K' },
    ],
  },
  {
    id: 'puzzle_khong_thac_tien_nhan',
    title: 'Ngọa Tào Tiên Nhân Sát',
    difficulty: 'Tuyệt Thế',
    stars: 3,
    maxMoves: 3,
    hint: 'Phối hợp Mã nhảy cánh phải cùng Xe và Tốt cao (2,4) ép sát cung Đen — chiếu liên hoàn không ngừng nghỉ.',
    storyNote: 'Trân Lung cuối cùng trên đỉnh Thiên Cơ Đỉnh: đòi hỏi tâm pháp vững chãi như bàn thạch.',
    rewardDaoY: 32,
    pieces: [
      { r: 0, c: 4, side: 'black', type: 'K' },
      { r: 0, c: 3, side: 'black', type: 'A' },
      { r: 2, c: 4, side: 'black', type: 'E' },
      { r: 3, c: 7, side: 'red', type: 'H' },
      { r: 2, c: 1, side: 'red', type: 'R' },
      { r: 1, c: 3, side: 'red', type: 'P' },
      { r: 9, c: 4, side: 'red', type: 'K' },
    ],
  },
];
