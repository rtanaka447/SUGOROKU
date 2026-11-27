import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDiceValueFromRotation, type QuaternionLike } from '../../src/core/diceLogic';

class TestVector3 {
  constructor(public x: number, public y: number, public z: number) {}

  clone(): TestVector3 {
    return new TestVector3(this.x, this.y, this.z);
  }

  applyQuaternion({ x, y, z, w }: QuaternionLike): TestVector3 {
    const ix = w * this.x + y * this.z - z * this.y;
    const iy = w * this.y + z * this.x - x * this.z;
    const iz = w * this.z + x * this.y - y * this.x;
    const iw = -x * this.x - y * this.y - z * this.z;

    this.x = ix * w + iw * -x + iy * -z - iz * -y;
    this.y = iy * w + iw * -y + iz * -x - ix * -z;
    this.z = iz * w + iw * -z + ix * -y - iy * -x;
    return this;
  }

  dot(vector: TestVector3): number {
    return this.x * vector.x + this.y * vector.y + this.z * vector.z;
  }
}

describe('getDiceValueFromRotation', () => {
  beforeEach(() => {
    vi.stubGlobal('THREE', { Vector3: TestVector3 });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each([
    ['+X', { x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 }, 1],
    ['-X', { x: 0, y: 0, z: -Math.SQRT1_2, w: Math.SQRT1_2 }, 6],
    ['+Y', { x: 0, y: 0, z: 0, w: 1 }, 3],
    ['-Y', { x: 1, y: 0, z: 0, w: 0 }, 4],
    ['+Z', { x: -Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 }, 2],
    ['-Z', { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 }, 5]
  ] as const)('returns the value on the %s face when it points up', (_face, quaternion, value) => {
    expect(getDiceValueFromRotation(quaternion)).toBe(value);
  });
});
