import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

describe('isDiceStopped', () => {
  let dicePhysics: typeof import('../../src/core/dicePhysics');

  beforeAll(async () => {
    vi.stubGlobal('THREE', {
      BoxGeometry: class {},
      Vector3: class {}
    });
    dicePhysics = await import('../../src/core/dicePhysics');
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it('returns true when both linear and angular velocities are below the threshold', () => {
    const stationaryBody = {
      getLinearVelocity: () => ({ x: () => 0.01, y: () => 0.01, z: () => 0.01 }),
      getAngularVelocity: () => ({ x: () => 0.01, y: () => 0.01, z: () => 0.01 })
    };

    expect(dicePhysics.isDiceStopped(stationaryBody)).toBe(true);
  });

  it('returns false when either velocity exceeds the threshold', () => {
    const movingBody = {
      getLinearVelocity: () => ({ x: () => 0.1, y: () => 0, z: () => 0 }),
      getAngularVelocity: () => ({ x: () => 0, y: () => 0, z: () => 0 })
    };

    expect(dicePhysics.isDiceStopped(movingBody)).toBe(false);
  });
});
