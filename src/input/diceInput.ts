// サイコロホールドの近接判定
interface ProjectedVector {
  x: number;
  y: number;
  project(camera: object): ProjectedVector;
}

interface ProjectableVector {
  x: number;
  y: number;
  clone(): ProjectedVector;
}

export interface NormalizedPointer {
  x: number;
  y: number;
}

export interface DicePosition {
  position: ProjectableVector;
}

export function pointerIsNearDice(pointer: NormalizedPointer, dice: DicePosition, camera: object): boolean {
  const dicePosition = dice.position.clone();
  dicePosition.project(camera); // 3D座標 → 2Dスクリーン座標に変換

  const dx = pointer.x - dicePosition.x;
  const dy = pointer.y - dicePosition.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  return distance < 0.2; // ← 判定の甘さ（0.2なら少しズレてもOK）
}
