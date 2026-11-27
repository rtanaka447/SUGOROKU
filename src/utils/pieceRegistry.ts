const playerPieces = new Map<string, HTMLElement>();

export function setPiece(playerName: string, piece: HTMLElement): void {
  playerPieces.set(playerName, piece);
}

export function getPiece(playerName: string): HTMLElement | undefined {
  return playerPieces.get(playerName);
}

export function clearPieces(): void {
  playerPieces.clear();
}

export function getAllPieces(): Map<string, HTMLElement> {
  return playerPieces;
}
