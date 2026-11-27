import { beforeEach, describe, expect, it } from 'vitest';
import { clearPieces, getAllPieces, getPiece, setPiece } from '../../src/utils/pieceRegistry';

describe('piece registry', () => {
  beforeEach(() => {
    clearPieces();
  });

  it('stores and retrieves a player piece', () => {
    const piece = { id: 'piece-1' } as HTMLElement;

    setPiece('Aki', piece);

    expect(getPiece('Aki')).toBe(piece);
    expect(getAllPieces().get('Aki')).toBe(piece);
  });

  it('returns undefined for an unknown player', () => {
    expect(getPiece('Unknown')).toBeUndefined();
  });

  it('replaces a piece for an existing player and clears all pieces', () => {
    const firstPiece = { id: 'piece-1' } as HTMLElement;
    const replacement = { id: 'piece-2' } as HTMLElement;
    setPiece('Aki', firstPiece);
    setPiece('Aki', replacement);

    expect(getPiece('Aki')).toBe(replacement);

    clearPieces();

    expect(getAllPieces().size).toBe(0);
  });
});
