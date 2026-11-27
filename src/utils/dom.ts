function requiredElement(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Required page element #${id} was not found`);
  return element;
}

export function requiredInput(id: string): HTMLInputElement {
  const element = requiredElement(id);
  if (!(element instanceof HTMLInputElement)) throw new Error(`#${id} must be an input`);
  return element;
}

export function requiredSelect(id: string): HTMLSelectElement {
  const element = requiredElement(id);
  if (!(element instanceof HTMLSelectElement)) throw new Error(`#${id} must be a select`);
  return element;
}

export function requiredCanvas(id: string): HTMLCanvasElement {
  const element = requiredElement(id);
  if (!(element instanceof HTMLCanvasElement)) throw new Error(`#${id} must be a canvas`);
  return element;
}

export function requiredButton(id: string): HTMLButtonElement {
  const element = requiredElement(id);
  if (!(element instanceof HTMLButtonElement)) throw new Error(`#${id} must be a button`);
  return element;
}

export { requiredElement };
