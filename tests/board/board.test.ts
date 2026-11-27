import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateBoard, updateCellPositions } from '../../src/board/board';

class FakeElement {
  className = '';
  dataset: Record<string, string> = {};
  style: Record<string, string> = {};
  attributes: Record<string, string> = {};
  children: FakeElement[] = [];
  id = '';
  innerHTML = '';
  textContent: string | null = '';
  clientWidth = 800;
  offsetWidth = 100;
  offsetHeight = 40;

  constructor(readonly tagName: string) {}

  get classList() {
    return {
      contains: (name: string) => this.className.split(' ').includes(name),
      add: (...names: string[]) => {
        this.className = [...new Set([...this.className.split(' ').filter(Boolean), ...names])].join(' ');
      }
    };
  }

  appendChild(child: FakeElement): FakeElement {
    this.children.push(child);
    return child;
  }

  setAttribute(name: string, value: string): void {
    this.attributes[name] = String(value);
  }

  getAttribute(name: string): string | null {
    return this.attributes[name] ?? null;
  }

  findById(id: string): FakeElement | null {
    if (this.id === id) return this;
    for (const child of this.children) {
      const result = child.findById(id);
      if (result) return result;
    }
    return null;
  }
}

describe('board generation and layout', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('creates start and goal cells and computes paths between cells', () => {
    const boardElement = new FakeElement('div');
    boardElement.id = 'board';
    const fakeDocument = {
      getElementById: (id: string) => id === 'board' ? boardElement : boardElement.findById(id),
      createElement: (tagName: string) => new FakeElement(tagName),
      createElementNS: (_namespace: string, tagName: string) => new FakeElement(tagName)
    };
    vi.stubGlobal('document', fakeDocument);

    const { cells, board, svg } = generateBoard(5);

    expect(cells).toHaveLength(7);
    expect(cells[0].classList.contains('start')).toBe(true);
    expect(cells.at(-1)?.classList.contains('goal')).toBe(true);

    const { positions, paths } = updateCellPositions(cells, board, svg);

    expect(positions).toHaveLength(cells.length);
    expect(paths).toHaveLength(cells.length - 1);
    expect(paths[0].getAttribute('d')).toContain('M ');
    expect(svg.getAttribute('viewBox')).toContain('800');
  });
});
