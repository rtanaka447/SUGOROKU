import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addPlayer,
  applyEvent,
  getPlayers,
  getState,
  getPlayerDiceCount,
  getTurnOrder,
  setCurrentPlayer,
  setPlayers,
  setTurnOrder
} from '../../src/state/gameState';

describe('player state', () => {
  beforeEach(() => {
    setPlayers([
      { name: 'Aki', pieceId: 0, position: 0, orderIndex: 0, diceBonus: 0, effectMultiplier: 1 },
      { name: 'Mina', pieceId: 1, position: 6, orderIndex: 1, diceBonus: 0, effectMultiplier: 1 }
    ]);
    setTurnOrder(['Aki', 'Mina']);
    setCurrentPlayer('Aki');
    getState().currentTurnIndex = 0;
    vi.stubGlobal('document', { querySelector: vi.fn(() => null) });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('initializes a newly added player with zero dice bonus', () => {
    const player = addPlayer('Kai', 2);

    expect(player).toMatchObject({
      name: 'Kai',
      pieceId: 2,
      position: 3,
      orderIndex: 2,
      diceBonus: 0,
      effectMultiplier: 1
    });
    expect(getPlayers()).toContain(player);
    expect(getTurnOrder()).toEqual(['Aki', 'Mina', 'Kai']);
  });

  it('applies a bonus-dice event to a newly added player', () => {
    const player = addPlayer('Kai', 2);

    applyEvent(player, '次ターン\nサイコロ2個');

    expect(player.diceBonus).toBe(1);
  });

  it('returns one base die plus the player bonus', () => {
    const player = getPlayers()[0];
    player.diceBonus = 2;

    expect(getPlayerDiceCount(player)).toBe(3);
  });

  it('returns one die when there is no player', () => {
    expect(getPlayerDiceCount(null)).toBe(1);
  });
});
