export interface Player {
  name: string;
  pieceId: number;
  position: number;
  orderIndex: number;
  diceBonus: number;
  effectMultiplier: number;
}

export interface GameState {
  currentPlayer: string;
  players: Player[];
  canRoll: boolean;
  canJudgeDice: boolean;
  currentTurnIndex: number;
  turnOrder: string[];
}

export interface GameCell extends HTMLElement {
  event?: string;
}

export type EventResult = { needsReroll: true; type: string } | undefined;

const state: GameState = {
  currentPlayer: "",
  players: [], // { name, pieceId, position, orderIndex, diceBonus, effectMultiplier }
  canRoll: false,
  canJudgeDice: false,
  currentTurnIndex: 0,
  turnOrder: []
};

export function getState(): GameState {
  return state;
}

export function setCurrentPlayer(name: string): void {
  state.currentPlayer = name;
}

export function setCanRoll(value: boolean): void {
  state.canRoll = value;
}

export function setCanJudgeDice(value: boolean): void {
  state.canJudgeDice = value;
}

export function getCurrentPlayer(): Player | null {
  const order = getTurnOrder();
  if (!order || order.length === 0) return null;

  let attempts = 0;
  while (attempts < order.length) {
    const currentName = order[state.currentTurnIndex % order.length];
    const player = getPlayers().find(p => p.name === currentName);
    if (player) {
      return player;
    }
    state.currentTurnIndex++;
    attempts++;
  }
  console.warn("[getCurrentPlayer] プレイヤーが見つからない");
  return null; // 全員削除されていた場合
}

export function getPlayerDiceCount(player: Player | null): number {
  return 1 + (player?.diceBonus ?? 0);
}


export function setPlayers(playerList: Player[]): void {
  state.players = playerList;
}

export function getPlayers(): Player[] {
  return state.players;
}

// 母集団を生成
export function createEventPool(MAX_CELL_INDEX: number): string[] {
  return [
    ...Array(Math.round(MAX_CELL_INDEX / 2)).fill("半揮"),
    ...Array(Math.round(MAX_CELL_INDEX / 5)).fill("満水"),
    ...Array(Math.round(MAX_CELL_INDEX / 3)).fill("次の人 半揮"),
    ...Array(Math.round(MAX_CELL_INDEX / 3)).fill("前の人 半揮"),
    ...Array(Math.round(MAX_CELL_INDEX / 5)).fill("指名 半揮"),
    ...Array(Math.round(MAX_CELL_INDEX / 3)).fill("先頭 半揮"),
    ...Array(Math.round(MAX_CELL_INDEX / 5)).fill("次ターン2倍"),
    ...Array(Math.round(MAX_CELL_INDEX / 5)).fill("次ターン\nサイコロ2個"),
    ...Array(Math.round(MAX_CELL_INDEX / 10)).fill("サイコロの出目\n×\n半揮"),
    ...Array(Math.round(MAX_CELL_INDEX / 5)).fill("ゲーム"),
  ];
}

// セルにイベントを割り当て
export function assignEventsToCells(cells: GameCell[], MAX_CELL_INDEX: number): void {
  let pool = createEventPool(MAX_CELL_INDEX);

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (cell.classList.contains("start")) {
      cell.event = "半揮";
    } else if (cell.classList.contains("goal")) {

    } else {
      const randomIndex = Math.floor(Math.random() * pool.length);
      cell.event = pool.splice(randomIndex, 1)[0]; // 使用したら取り除く
    }
  }
}

export function logEventDistribution(cells: GameCell[]): void {
  const counts: Record<string, number> = {};

  cells.forEach(cell => {
    if (cell.event) {
      counts[cell.event] = (counts[cell.event] || 0) + 1;
    }
  });

  console.log("=== イベント割り当て結果 ===");
  Object.entries(counts).forEach(([event, count]) => {
    console.log(`${event}: ${count}個`);
  });
}

export function addPlayer(name: string, pieceId: number): Player {
  const players = getPlayers();

  // 先頭とビリを判定
  const leader = getLeader(players);
  const tail = getTail(players);

  // ランダムな挿入位置を決定
  const insertPos = leader && tail ? getRandomInsertPosition(leader, tail) : 0;

  // 新しいプレイヤーオブジェクト
  const newPlayer = {
    name,
    pieceId,
    position: insertPos,
    orderIndex: players.length,
    diceBonus: 0,
    effectMultiplier: 1
  };
  setPlayers([...players, newPlayer]);

  // ターン順序に追加
  const order = getTurnOrder();
  order.push(name);
  setTurnOrder(order);

  // 駒リストに追加
  const pieces = getPieces();
  pieces.push(pieceId);

  return newPlayer;
}


export function removePlayer(name: string): Player[] {
  state.players = state.players.filter(p => p.name !== name);
  return state.players;
}

// 順番や駒は都度生成
export function getTurnOrder(): string[] {
  return state.turnOrder;
}

export function setTurnOrder(order: string[]): void {
  state.turnOrder = order;
}

export function getPieces(): number[] {
  return state.players.map(p => p.pieceId);
}

// 先頭を探す
export function getLeader(players: Player[]): Player | null {
  if (players.length === 0) return null;
  // 最も進んだマスを求める
  const maxPos = Math.max(...players.map(p => p.position));

  // そのマスにいるプレイヤーを抽出
  const candidates = players.filter(p => p.position === maxPos);

  // 同着なら orderIndex が小さい人（先にスロットを埋めた人）
  candidates.sort((a, b) => {
    const pieceA = document.querySelector<HTMLElement>(`.playerPiece[data-piece-id="${a.pieceId}"]`);
    const pieceB = document.querySelector<HTMLElement>(`.playerPiece[data-piece-id="${b.pieceId}"]`);
    const slotA = Number.parseInt(pieceA?.dataset.slot ?? "0", 10) || 0;
    const slotB = Number.parseInt(pieceB?.dataset.slot ?? "0", 10) || 0;
    return slotA - slotB;
  });

  return candidates[0] ?? null; // 先頭プレイヤー
}

// ビリを探す
export function getTail(players: Player[]): Player | null {
  if (players.length === 0) return null;
  const minPos = Math.min(...players.map(p => p.position));
  const candidates = players.filter(p => p.position === minPos);
  candidates.sort((a, b) => a.orderIndex - b.orderIndex);
  return candidates[0] ?? null; // ビリのプレイヤー
}

export function getRandomInsertPosition(leader: Player, tail: Player): number {
  return Math.floor(Math.random() * (leader.position - tail.position + 1)) + tail.position;
}

export function normalizeTurnIndex(): void {
  const order = getTurnOrder();
  if (!order || order.length === 0) {
    state.currentTurnIndex = 0;
    return;
  }
  state.currentTurnIndex = state.currentTurnIndex % order.length;
  if (state.currentTurnIndex < 0) {
    state.currentTurnIndex += order.length;
  }
}

// サイコロ数をリセット
function resetDiceBonus(player: Player): void {
  player.diceBonus = 0;
}

// イベントカードの処理
export function applyEvent(player: Player, eventType: string): EventResult {

  // --- 効果倍率イベント（強化後も含む） ---
  if (
    eventType === "次ターン2倍" ||
    eventType === "次ターン4倍" ||
    eventType === "次ターン8倍" ||
    eventType === "次ターン16倍"
  ) {
    player.effectMultiplier *= 2;

    return;
  }

  // --- サイコロ追加イベント（強化後も含む） ---
  if (
    eventType === "次ターン\nサイコロ2個" ||
    eventType === "次ターン\nサイコロ3個" ||
    eventType === "次ターン\nサイコロ5個" ||
    eventType === "次ターン\nサイコロ9個"
  ) {
    player.diceBonus += 1 * player.effectMultiplier;
    return;
  }

  // --- 半揮 / 満水 系イベント（強化後も含む） ---
  if (
    eventType === "サイコロの出目\n×\n半揮" ||
    eventType === "サイコロの出目\n×\n満水" ||
    eventType === "サイコロの出目\n×\n満水2杯" ||
    eventType === "サイコロの出目\n×\n満水4杯"
  ) {
    return { needsReroll: true, type: eventType };
  }
}


// ターン効果をリセット
export function endTurn(): void {
  const currentPlayer = getCurrentPlayer();
  if (currentPlayer) {
    resetDiceBonus(currentPlayer);
    //currentPlayer.effectMultiplier = 1; // 2倍効果もリセット
  }
  normalizeTurnIndex();
}

export function getEffectCutinText(multiplier: number): string {
  return `効果${multiplier}倍!!`;
}

export function applyEffectMultiplier(eventText: string, multiplier: number): string {
  const level = multiplierToLevel(multiplier);

  if (effectMap[eventText]) {
    const list = effectMap[eventText];
    return list[Math.min(level, list.length - 1)];
  }

  return eventText;
}

const effectMap: Record<string, string[]> = {
  "半揮": ["半揮", "満水", "満水2杯", "満水4杯"],
  "満水": ["満水", "満水2杯", "満水4杯", "満水8杯"],

  "次の人 半揮": ["次の人 半揮", "次の人 満水", "次の人 満水2杯", "次の人 満水4杯"],
  "前の人 半揮": ["前の人 半揮", "前の人 満水", "前の人 満水2杯", "前の人 満水4杯"],
  "指名 半揮": ["指名 半揮", "指名 満水", "指名 満水2杯", "指名 満水4杯"],
  "先頭 半揮": ["先頭 半揮", "先頭 満水", "先頭 満水2杯", "先頭 満水4杯"],

  "次ターン2倍": ["次ターン2倍", "次ターン4倍", "次ターン8倍", "次ターン16倍"],
  "次ターン\nサイコロ2個": [
    "次ターン\nサイコロ2個",
    "次ターン\nサイコロ3個",
    "次ターン\nサイコロ5個",
    "次ターン\nサイコロ9個"
  ],

  "サイコロの出目\n×\n半揮": [
    "サイコロの出目\n×\n半揮",
    "サイコロの出目\n×\n満水",
    "サイコロの出目\n×\n満水2杯",
    "サイコロの出目\n×\n満水4杯"
  ]
};

export function multiplierToLevel(multiplier: number): number {
  if (multiplier <= 1) return 0;  // 通常
  if (multiplier <= 2) return 1;  // 2倍
  if (multiplier <= 4) return 2;  // 4倍
  if (multiplier <= 8) return 3;  // 8倍
  if (multiplier <= 16) return 4; // 16倍

  // それ以上の倍率が来ても破綻しないように
  return 4;
}
