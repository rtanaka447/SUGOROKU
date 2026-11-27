export interface QuaternionLike {
  x: number;
  y: number;
  z: number;
  w: number;
}

interface Vector3Like {
  clone(): Vector3Like;
  applyQuaternion(quaternion: QuaternionLike): Vector3Like;
  dot(vector: Vector3Like): number;
}

declare const THREE: {
  Vector3: new (x: number, y: number, z: number) => Vector3Like;
};

export type DiceValue = 1 | 2 | 3 | 4 | 5 | 6;

// 出目の判定
export function getDiceValueFromRotation(quaternion: QuaternionLike): DiceValue | null {
  const up = new THREE.Vector3(0, 1, 0);

  // サイコロの各面の法線（ローカル座標）
  const faces: { value: DiceValue; normal: Vector3Like }[] = [
    { value: 1, normal: new THREE.Vector3(1, 0, 0) },   // +X
    { value: 6, normal: new THREE.Vector3(-1, 0, 0) },  // -X
    { value: 3, normal: new THREE.Vector3(0, 1, 0) },   // +Y
    { value: 4, normal: new THREE.Vector3(0, -1, 0) },  // -Y
    { value: 2, normal: new THREE.Vector3(0, 0, 1) },   // +Z
    { value: 5, normal: new THREE.Vector3(0, 0, -1) },  // -Z
  ];

  let bestValue: DiceValue | null = null;
  let bestDot = -Infinity;

  faces.forEach(face => {
    const worldNormal = face.normal.clone().applyQuaternion(quaternion);
    const dot = worldNormal.dot(up); // 上向き度合い

    if (dot > bestDot) {
      bestDot = dot;
      bestValue = face.value;
    }
  });

  return bestValue;
}
