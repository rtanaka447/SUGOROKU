export function shuffle<T>(items: T[]): T[] {
  return items
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

export function createPlayerInputRow(index: number): HTMLElement {
  const row = document.createElement("div");
  row.className = "playerInputRow";

  const input = document.createElement("input");
  input.type = "text";
  input.id = `player${index}`;
  input.placeholder = `プレイヤー${index + 1}`;

  const pieceSelect = document.createElement("div");
  pieceSelect.className = "pieceSelect";
  pieceSelect.dataset.playerIndex = String(index);

  const preview = document.createElement("div");
  preview.className = "piecePreview no-select";
  preview.textContent = "？";

  pieceSelect.appendChild(preview);
  row.appendChild(input);
  row.appendChild(pieceSelect);
  return row;
}

export function showPieceSelectionPopup(
  playerIndex: number,
  targetElement: HTMLElement,
  selectedPieces: Array<number | null>,
  usedPieceIds: Set<number>
): void {
  const popup = document.createElement("div");
  popup.className = "piecePopup";

  for (let pieceId = 0; pieceId < 10; pieceId++) {
    const image = document.createElement("img");
    image.src = `images/piece${pieceId + 1}.webp`;
    image.className = "pieceOption";
    image.dataset.pieceId = String(pieceId);

    if (usedPieceIds.has(pieceId)) {
      image.style.opacity = "0.4";
      image.style.pointerEvents = "none";
    }

    image.addEventListener("click", () => {
      const previousPieceId = selectedPieces[playerIndex];
      if (previousPieceId !== null && previousPieceId !== undefined) {
        usedPieceIds.delete(previousPieceId);
      }

      selectedPieces[playerIndex] = pieceId;
      usedPieceIds.add(pieceId);
      const preview = targetElement.querySelector<HTMLElement>(
        `.pieceSelect[data-player-index="${playerIndex}"] .piecePreview`
      );
      if (preview) {
        preview.innerHTML = `<img src="images/piece${pieceId + 1}.webp" />`;
        preview.classList.remove("no-select");
      }
      popup.remove();
    });

    popup.appendChild(image);
  }

  document.body.appendChild(popup);
  const rect = targetElement.getBoundingClientRect();
  popup.style.position = "absolute";
  popup.style.top = `${rect.top + window.scrollY + rect.height / 2 - popup.offsetHeight / 2}px`;
  popup.addEventListener("click", event => event.stopPropagation());

  function handleOutsideClick(event: MouseEvent): void {
    if (!(event.target instanceof Node) || !popup.contains(event.target)) {
      popup.remove();
      document.removeEventListener("click", handleOutsideClick);
    }
  }

  document.addEventListener("click", handleOutsideClick);
}
