import { describe, expect, it } from 'vitest';
import { pointerIsNearDice, type NormalizedPointer } from '../../src/input/diceInput';

describe('pointerIsNearDice', () => {
  it('checks projected distance without mutating the dice position', () => {
    const position = {
      x: 0,
      y: 0,
      clone() {
        return {
          x: this.x,
          y: this.y,
          project() {
            this.x = 0.1;
            this.y = 0.1;
            return this;
          }
        };
      }
    };

    const pointer: NormalizedPointer = { x: 0.2, y: 0.2 };
    expect(pointerIsNearDice(pointer, { position }, {})).toBe(true);
    expect(position).toMatchObject({ x: 0, y: 0 });
  });

  it('returns false when the pointer is outside the hit radius', () => {
    const position = {
      x: 0,
      y: 0,
      clone() {
        return { x: 0, y: 0, project() { return this; } };
      }
    };

    expect(pointerIsNearDice({ x: 0.3, y: 0.3 }, { position }, {})).toBe(false);
  });
});
