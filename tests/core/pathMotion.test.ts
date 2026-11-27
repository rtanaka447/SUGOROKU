import { afterEach, describe, expect, it, vi } from 'vitest';
import { movePieceAlongPath } from '../../src/core/pathMotion';

describe('movePieceAlongPath', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('moves a piece to the end of an SVG path', async () => {
    const piece = { offsetWidth: 20, offsetHeight: 10, style: {} } as HTMLElement;
    const board = {
      scrollTop: 5,
      getBoundingClientRect: () => ({ left: 10, top: 20 })
    } as HTMLElement;
    const svg = {
      createSVGPoint: () => ({
        x: 0,
        y: 0,
        matrixTransform: () => ({ x: 100, y: 200 })
      }),
      getScreenCTM: () => ({})
    } as unknown as SVGSVGElement;
    const path = {
      ownerSVGElement: svg,
      getPointAtLength: () => ({ x: 1, y: 2 })
    } as unknown as SVGPathElement;

    vi.spyOn(performance, 'now').mockReturnValue(100);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(200);
      return 1;
    });

    await movePieceAlongPath(piece, path, board, 0, 10, 100);

    expect(piece.style.left).toBe('80px');
    expect(piece.style.top).toBe('180px');
  });

  it('resolves without moving if the path is not attached to an SVG', async () => {
    const piece = { style: {} } as HTMLElement;
    const board = {} as HTMLElement;
    const path = { ownerSVGElement: null } as unknown as SVGPathElement;
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(movePieceAlongPath(piece, path, board, 0, 10, 100)).resolves.toBeUndefined();
    expect(error).toHaveBeenCalledOnce();
  });
});
