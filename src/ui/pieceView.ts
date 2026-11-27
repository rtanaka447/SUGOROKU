export function positionPiece(piece: HTMLElement, cell: HTMLElement): void {
  const isStart = cell.classList.contains("start");

  // スロット構成を切り替える
  const groupSize = isStart ? 6 : 2; // 横方向の数
  const maxSlots = isStart ? parseInt(cell.dataset.slotCount ?? "", 10) || 1 : groupSize * 3;

  const sampleCell = document.querySelector<HTMLElement>(".cell:not(.start)");
  if (!sampleCell) throw new Error("A board cell was not found");
  const cellSize = sampleCell.offsetWidth;

  // 既存のスロットを取得
  const usedSlots = Array.from(cell.querySelectorAll<HTMLElement>(".playerPiece"))
    .filter(p => p !== piece) // ← 自分自身を除外
    .map(p => parseInt(p.dataset.slot ?? "", 10))
    .filter(n => !isNaN(n));

  // 空いているスロットを探す
  let slot = 0;
  while (usedSlots.includes(slot) && slot < maxSlots) {
    slot++;
  }

  // 左上から詰めるための行列計算
  const column = slot % groupSize;
  const row = Math.floor(slot / groupSize);

  // サイズ調整（コマをセルにフィットさせる）
  piece.style.width = `${cellSize * 0.76}px`;  // 70%サイズなど調整可能
  piece.style.height = `${cellSize * 0.76}px`;
  let offsetX, offsetY;
  
  // 配置位置（オフセット）
  if(isStart){
    const totalWidth = cell.offsetWidth;
    const pieceWidth = cellSize * 0.76;
    const spacing = (totalWidth - pieceWidth * maxSlots) / (maxSlots + 1); // 両端に余白

    offsetX = spacing * (slot + 1) + pieceWidth * slot;
    offsetY = (cell.offsetHeight - cellSize * 0.76) / 2;
  }else{
    if (column === 0){
      offsetX = -cellSize * 0.13;
    }else{
      offsetX = cellSize * 0.37;
    }
    offsetY = row * (cellSize * 0.75);
  }

  piece.style.left = `${offsetX}px`;
  piece.style.top = `${offsetY}px`;
  piece.dataset.slot = String(slot); // スロット記録

  const isGoal = cell.classList.contains("goal");
  if (isGoal) {
    // 例：中央に重ねて配置
    piece.style.left = `${(cell.offsetWidth - piece.offsetWidth) / 2}px`;
    piece.style.top = `${(cell.offsetHeight - piece.offsetHeight) / 2}px`;
  }

  // 中の画像にもサイズを反映
  const img = piece.querySelector("img");
  if (img) {
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "contain"; // はみ出し防止
  }

  cell.appendChild(piece);
}

// コマにプレイヤー名を表示
export function showNameBubble(pieceElement: HTMLElement, playerName: string): void {
  // 既存の吹き出しを削除
  const oldBubble = pieceElement.querySelector(".nameBubble");
  if (oldBubble) oldBubble.remove();

  // 新しい吹き出しを作成
  const bubble = document.createElement("div");
  bubble.className = "nameBubble";
  bubble.textContent = playerName;

  pieceElement.appendChild(bubble);
}
