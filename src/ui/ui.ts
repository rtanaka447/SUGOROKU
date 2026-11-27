import {
  getPlayers, setPlayers, getCurrentPlayer, getTurnOrder, setCurrentPlayer,
  removePlayer, getLeader, setTurnOrder, getPieces, normalizeTurnIndex,
  getState, applyEvent, endTurn, applyEffectMultiplier, getEffectCutinText,
  setCanRoll, setCanJudgeDice
} from '../state/gameState.js';
import { setPiece, getPiece, clearPieces } from '../utils/pieceRegistry.ts';
import { movePieceAlongPath } from "../core/pathMotion.ts";
import { updateCellPositions } from '../board/board.ts';
import { fadeVolume, playBGM, playEffect2xCutinSound, } from "../sounds/bgmManager.ts";
import type { GameCell } from "../state/gameState.ts";
import { requiredButton, requiredElement } from "../utils/dom.ts";
import { positionPiece, showNameBubble } from "./pieceView.ts";
export { showNameBubble } from "./pieceView.ts";

let currentNextPlayerButton: HTMLElement | null = null;
let currentTurnInfo: HTMLElement | null = null;

export function setupPlayers(count: number, gameScreen: HTMLElement, playerNames: string[], pieceIds: number[]): void {
  const players = [];
  const cells = document.querySelectorAll<HTMLElement>(".cell");
  const startCell = document.querySelector<HTMLElement>(".cell.start");
  if (!startCell) throw new Error("The start cell was not found");
  startCell.dataset.slotCount = String(count); // プレイヤー数を記録

  // 既存のコマを削除
  document.querySelectorAll(".playerPiece").forEach(p => p.remove());

  for (let i = 0; i < count; i++) {
    // 初期位置は0
    const name = playerNames[i] || `プレイヤー${i + 1}`;
    const piece = document.createElement("div");
    piece.className = "playerPiece";
    piece.id = `piece${i}`;
    piece.dataset.playerName = name;

    // 既存プレイヤー情報を取得
    const existingPlayer = getPlayers().find(p => p.name === name);

    // 駒IDは既存があれば引き継ぐ、なければ新規
    const pieceId = existingPlayer ? existingPlayer.pieceId : pieceIds[i];
    piece.dataset.pieceId = String(pieceId);

    // 位置も既存があれば引き継ぐ
    const position = existingPlayer ? existingPlayer.position : 0;

    // サイコロ効果も引き継ぐ（なければ初期値）
    const diceBonus = existingPlayer ? existingPlayer.diceBonus : 0;
    const effectMultiplier = existingPlayer ? existingPlayer.effectMultiplier : 1;

    // コマ画像を表示
    const img = document.createElement("img");
    img.src = `images/piece${pieceId + 1}.webp`;
    img.className = "pieceImage";
    piece.appendChild(img);

    piece.dataset.pieceId = String(pieceId);

    const positionCell = cells[position];
    if (!positionCell) throw new Error(`Cell ${position} was not found`);
    positionPiece(piece, positionCell);

    // コマをマップに登録
    setPiece(name, piece);

    // コマにイベントを付与
    document.querySelectorAll<HTMLElement>(".playerPiece").forEach(piece => {
      const playerName = piece.dataset.playerName; // 事前にdata属性で名前を持たせておく
      piece.addEventListener("click", () => {
        showNameBubble(piece as HTMLElement, playerName ?? "");
      });
    });

    // プレイヤー情報を保存
    players.push({ name, position, pieceId, orderIndex: i, diceBonus, effectMultiplier });
  }

  setPlayers(players);
}

// 最初のプレイヤー表示
export function updateTurnDisplay(playerName: string, turnInfo: HTMLElement, nextPlayerButton: HTMLElement): void {
  currentTurnInfo = turnInfo;
  currentNextPlayerButton = nextPlayerButton;
  turnInfo.textContent = `次は ${playerName} の番です`;
  //nextPlayerButton.classList.add("show");
}

// コマを移動する関数
export async function movePlayer(diceValue: number, currentPlayerName: string): Promise<string> {
  const players = getPlayers();
  const cells = document.querySelectorAll<GameCell>(".cell");
  const board = requiredElement("board");
  const MAX_CELL_INDEX = cells.length - 1;
  const svg = document.querySelector<SVGSVGElement>("svg");
  if (!svg) throw new Error("Board SVG was not found");
  let gameEnded = false;

  // 名前からインデックス取得
  const playerIndex = players.findIndex(p => p.name === currentPlayerName);
  const piece = getPiece(currentPlayerName);
  if (!piece || playerIndex < 0 || !players[playerIndex]) throw new Error(`Player ${currentPlayerName} was not found`);
  
  // 現在のプレイヤーの位置を更新
  let currentPos = players[playerIndex].position;
  let targetPos = currentPos + diceValue;

  // 範囲チェック
  if (targetPos > MAX_CELL_INDEX) targetPos = MAX_CELL_INDEX;
  if (targetPos < 0) targetPos = 0;
  const finalCell = cells[targetPos];
  if (!finalCell) throw new Error(`Cell ${targetPos} was not found`);

  // --- ここで特殊処理を分岐 ---
  if (diceValue <= -1) {
    await animateMinusOne(piece, targetPos, finalCell);
  }
  else {
    // 出目の数だけ一歩ずつ滑らかに移動
    for (let i = currentPos; i < targetPos; i++) {
      const { positions, paths } = updateCellPositions(Array.from(cells), board, svg);
      const path = paths[i]; // i番目のpathを取得
      if (!path) continue;
      const endLength = path.getTotalLength();
      const speed = 0.2; // pixel per ms
      const duration = endLength / speed;

      if (!path || !path.ownerSVGElement) {
        console.warn(`path[${i}] が無効です。ownerSVGElement:`, path?.ownerSVGElement);
        continue; // または break、resolve、return など状況に応じて
      }

      // アニメ開始前に駒を board 直下へ移動
      if (piece.parentElement !== board) {
        // パスの始点座標を取得
        const startPoint = path.getPointAtLength(0);
        const svg = path.ownerSVGElement;
        const pt = svg.createSVGPoint();
        pt.x = startPoint.x;
        pt.y = startPoint.y;

        // SVG座標をスクリーン座標に変換
        const screenCTM = svg.getScreenCTM();
        if (!screenCTM) continue;
        const screenPt = pt.matrixTransform(screenCTM);
        const boardRect = board.getBoundingClientRect();

        const boardX = screenPt.x - boardRect.left - piece.offsetWidth/2 + board.scrollLeft;
        const boardY = screenPt.y - boardRect.top - piece.offsetHeight/2 + board.scrollTop;

        // 駒をパス始点に配置（中心補正なし）
        piece.style.left = boardX + "px";
        piece.style.top  = boardY + "px";
        board.appendChild(piece);
      }

      await new Promise(r => requestAnimationFrame(r)); // レイアウト確定を待つ

      await movePieceAlongPath(piece, path, board, 0, endLength, duration);

      // 移動完了後にセル内のslotへ再配置
      if (i === targetPos - 1){
        positionPiece(piece, finalCell);
      }
      else{
        await delay(100);
      }
      players[playerIndex].position = i + 1;
    }
  }
    
  endTurn();
  players[playerIndex].position = targetPos;
  setPlayers(players);
      
  // ゴール判定
  if (players[playerIndex].position === MAX_CELL_INDEX && !gameEnded) {
    gameEnded = true;

    requestAnimationFrame(() => {
      setTimeout(() => {
        alert(`${players[playerIndex].name}がゴール！`);

        // ランキング表示
        showRanking();

        //ホームボタン表示
        requiredElement("backToHomeButton").style.display = "inline-block";
      }, 500);
    });
  }

  // 次のプレイヤー名を取得
  const turnOrder = getTurnOrder();
  const currentIndex = turnOrder.indexOf(currentPlayerName);

  const nextPlayerName = turnOrder[(currentIndex + 1) % turnOrder.length];

  // イベントカードの表示
  const stoppedCell = cells[targetPos];
  if (stoppedCell.event) {
    showEventCard(stoppedCell.event);
  }

  //setCurrentPlayer(nextPlayerName);
  

  return nextPlayerName;
}

// コマの色分け
export function getColor(index: number): string {
  const colors = ["red", "blue", "green", "orange", "purple", "brown", "pink"];
  return colors[index % colors.length];
}

// ランキング表示（差分対応）
function showRanking() {
  const players = getPlayers();
  const cells = document.querySelectorAll(".cell");
  const MAX_CELL_INDEX = cells.length - 1;

  const ranked = [...players].sort((a, b) => {
    const aGoal = a.position >= MAX_CELL_INDEX ? 1 : 0;
    const bGoal = b.position >= MAX_CELL_INDEX ? 1 : 0;

    if (aGoal !== bGoal) return bGoal - aGoal;
    return b.position - a.position;
  });

  // 1位の位置（基準）
  const leaderPos = ranked[0].position;

  const message =
    "🏁 ゲーム終了！\n" +
    ranked
      .map((p, i) => {
        if (i === 0) {
          // 1位はそのまま表示
          const posText =
            p.position >= MAX_CELL_INDEX ? "ゴール" : `マス${p.position}`;
          return `1位：${p.name}（${posText}）`;
        } else {
          // 2位以下は差分表示
          const diff = leaderPos - p.position;
          const amount = diff / 2;
          return `${i + 1}位：${p.name}（-${diff}マス → ${amount}杯）`;
        }
      })
      .join("\n");

  alert(message);
}

//お椀エリアの出現
export function showBowlArea() {
  const bowl = requiredElement('bowlArea');
  bowl.classList.remove('hidden');
  bowl.classList.add('show');
  showDiceResult("？");
  fadeVolume(0.1);
}

//お椀エリアの非表示
export function hideBowlArea(rigidBodies: import('../core/dicePhysics.ts').DiceBodyData[]): void {
  const bowl = requiredElement('bowlArea');
  bowl.classList.remove('show');
  bowl.classList.add('hidden');
  fadeVolume(0.4);
  
  rigidBodies.forEach(obj => {
    if (obj._value === -1) {
      // 落ちたサイコロだけリセット位置に戻す
      obj.mesh.position.set(0, 5, 0);
      obj.mesh.quaternion.set(0, 0, 0, 1);

      const t = new Ammo.btTransform();
      t.setIdentity();
      t.setOrigin(new Ammo.btVector3(0, 5, 0));
      t.setRotation(new Ammo.btQuaternion(0, 0, 0, 1));
      obj.body.setWorldTransform(t);

      setTimeout(() => {
        obj.body.setLinearVelocity(new Ammo.btVector3(0, 0, 0));
        obj.body.setAngularVelocity(new Ammo.btVector3(0, 0, 0));
      }, 0);
    }
  });
}

//出目表示
export function showDiceResult(value: number | string): void {
  const resultDisplay = requiredElement('dice-result');
  resultDisplay.textContent = `出目：${value}`;
}

// コマの位置調整・配置
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function animateMinusOne(piece: HTMLElement, targetPos: number, finalCell: HTMLElement): Promise<void> {
  return new Promise(resolve => {
    setTimeout(() => {
      // 一度上に消す
      piece.classList.add("disappear");    
    
      setTimeout(() => {
        // 新しいマスに配置
        positionPiece(piece, finalCell);

        setTimeout(() => {
          // 2回 requestAnimationFrame で確実に反映
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              piece.classList.remove("disappear");
              piece.classList.add("drop");
            });
          });

          setTimeout(() => {
            piece.classList.remove("drop");
            resolve();
          },700);
        }, 700);
      }, 650);
    }, 400);
  });
}

async function showEventCard(eventText: string): Promise<void> {
  const card = requiredElement("eventCard");
  const back = card.querySelector<HTMLElement>(".card-back");
  const inner = card.querySelector<HTMLElement>(".card-inner");
  if (!back || !inner) throw new Error("Event card content was not found");

  const currentPlayer = getCurrentPlayer();       // 今のプレイヤー名
  if (!currentPlayer) throw new Error("There is no current player");
  const turnOrder = getTurnOrder();               // 順番配列
  const targetPlayer = resolveTargetPlayer(eventText, currentPlayer.name, turnOrder);

  // --- 効果倍率の適用 ---
  const multiplier = currentPlayer.effectMultiplier;
  const beforeText = eventText;
  const afterText = applyEffectMultiplier(eventText, multiplier);
  
  card.classList.remove("hidden");
  back.textContent = beforeText;

  // カットインが必要かどうか（multiplier が 1 以外なら強化あり）
  const needsCutin = multiplier !== 1;

  // 効果適用
  const result = applyEvent(currentPlayer, afterText);

  // 半揮イベントならフラグを立てる
  if (result?.needsReroll) {
    window.currentEventType = "半揮系";
    setCanRoll(true);        // サイコロをつかめるようにする
    setCanJudgeDice(false);  // 判定はまだ開始しない
  } else {
    window.currentEventType = null;
  }

  // カットイン（必要なときだけ）
  if (needsCutin) {
    await playEffectCutin(multiplier);
  }

  // カットイン後にテキスト切り替え
  back.textContent = targetPlayer
    ? `${afterText}\n対象: ${targetPlayer}`
    : afterText;

  // 倍率カードかどうか判定
  const isMultiplierCard =
    afterText.startsWith("次ターン2倍") ||
    afterText.startsWith("次ターン4倍") ||
    afterText.startsWith("次ターン8倍") ||
    afterText.startsWith("次ターン16倍") ||
    afterText.startsWith("サイコロの出目");

  // 倍率カードじゃなければ multiplier をリセット
  if (!isMultiplierCard) {
    currentPlayer.effectMultiplier = 1;
  }

  // 少し遅れてめくる
  setTimeout(() => {
    inner.classList.add("flipped");
  
    // めくりアニメーションが終わった後にクリックイベントを登録
    setTimeout(() => {
      card.addEventListener("click", () => {
        card.classList.add("hidden");
        inner.classList.remove("flipped");
        currentNextPlayerButton?.classList.add("show");
      }, { once: true });
    }, 1000); // アニメーション時間に合わせて調整
  }, 500);

  if (result?.needsReroll) {
    await wait(2500);
    showBowlArea();
  }
}

function resolveTargetPlayer(eventText: string, currentPlayerName: string, turnOrder: string[]): string | null {
  const currentIndex = turnOrder.indexOf(currentPlayerName);

  if (eventText.startsWith("次の人")) {
    return turnOrder[(currentIndex + 1) % turnOrder.length];
  }
  if (eventText.startsWith("前の人")) {
    return turnOrder[(currentIndex - 1 + turnOrder.length) % turnOrder.length];
  }
  if (eventText.startsWith("先頭")) {
    return getLeader(getPlayers())?.name ?? null;
  }
  return null; // 対象なし
}

export function handleRemovePlayer(name: string, selectedPieces: Array<number | null>, usedPieceIds: Set<number>): void {
  // 削除対象プレイヤーを取得
  const players = getPlayers();
  const removedPlayer = players.find(p => p.name === name);
  // 実データ削除
  removePlayer(name);

  // --- 駒の使用状態を解放 ---
  if (removedPlayer) {
    // usedPieceIds から削除
    usedPieceIds.delete(removedPlayer.pieceId);
    // selectedPieces の該当インデックスを null に
    const playerIndex = players.findIndex(p => p.name === name);
    if (playerIndex !== -1) {
      selectedPieces[playerIndex] = null;
      updatePreview(requiredElement("gamePlayerList"), playerIndex, null);
      updatePreview(requiredElement("addPlayerForm"), playerIndex, null);
    }
  }

  // 順番を最新化
  const order = getPlayers().map(p => p.name);
  setTurnOrder(order);

  // 現在のインデックスを正規化
  normalizeTurnIndex();

  // 現在プレイヤーが削除されていた場合、正規化後のインデックスのプレイヤーに差し替え
  const current = getCurrentPlayer();
  if (current) setCurrentPlayer(current.name);

  // UI再構築（pieceId と名前のペアで）
  setupPlayers(getPlayers().length, requiredElement("gameScreen"), getTurnOrder(), getPieces());
  const cur = getCurrentPlayer();
  updateTurnDisplay(cur ? cur.name : "（プレイヤーなし）", requiredElement("turnInfo"), requiredElement("nextPlayerButton"));

  // 吹き出し等の残骸はクリア（必要なら）
  document.querySelectorAll(".nameBubble").forEach(b => b.remove());
}

// コマ選択のプレビュー更新
export function updatePreview(container: HTMLElement, playerIndex: number, pieceId: number | null): void {
  const preview = container.querySelector(
    `.piecePreview[data-player-index="${playerIndex}"]`
  );
  if (!preview) return;

  if (pieceId != null) {
    preview.innerHTML = `<img src="images/piece${pieceId + 1}.webp" />`;
    preview.classList.remove("no-select");
  } else {
    preview.textContent = "？";
    preview.classList.add("no-select");
  }
}

// 効果倍率のカットイン
async function playEffectCutin(multiplier: number): Promise<void> {
  const cutin = requiredElement("effectCutin");
  const cutinText = requiredElement("effectCutinText");
  const overlay = requiredElement("cutinOverlay");

  // カットインに表示するテキスト
  cutinText.textContent = getEffectCutinText(multiplier);

    // 背景暗転
  overlay.classList.remove("hidden");
  overlay.classList.add("show");

  // カットイン表示
  cutin.classList.remove("hidden");
  cutin.classList.add("show");

  await wait(200);

  // 稲妻走らせる
  cutin.classList.add("run");
  playEffect2xCutinSound();

  // 稲妻が終わるまで待つ（150ms）
  await wait(1000);

  // 稲妻クラスを外す
  cutin.classList.remove("run");

  await wait(800);

  // カットイン消す
  cutin.classList.remove("show");
  cutin.classList.add("hide");

  await wait(500);

  cutin.classList.add("hidden");
  cutin.classList.remove("hide");

  // 背景暗転解除
  overlay.classList.remove("show");
  await wait(300);
  overlay.classList.add("hidden");
}

export function showHankiResultPopup(text: string): Promise<void> {
  const popup = requiredElement("hankiResultPopup");
  const textBox = requiredElement("hankiResultText");
  const okButton = requiredButton("hankiResultOk");

  textBox.textContent = text;
  popup.classList.remove("hidden");

  return new Promise(resolve => {
    okButton.onclick = () => {
      popup.classList.add("hidden");
      resolve();
    };
  });
}

function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
