import { describe, expect, it, vi } from 'vitest';
import { resizeCanvasToFit, type CanvasCamera, type CanvasRenderer, type CanvasSurface } from '../../src/utils/canvasUtils';

describe('resizeCanvasToFit', () => {
  it('matches the canvas and renderer to the available size and renders the scene', () => {
    const canvas: CanvasSurface = {
      style: { width: '500px', height: '300px' } as CSSStyleDeclaration,
      clientWidth: 800,
      clientHeight: 450,
      width: 500,
      height: 300
    };
    const camera: CanvasCamera = {
      aspect: 1,
      updateProjectionMatrix: vi.fn()
    };
    const scene = {};
    const renderer: CanvasRenderer = {
      setSize: vi.fn(),
      setClearColor: vi.fn(),
      clear: vi.fn(),
      render: vi.fn()
    };

    resizeCanvasToFit(canvas, camera, renderer, scene);

    expect(canvas.style.width).toBe('');
    expect(canvas.style.height).toBe('');
    expect(canvas.width).toBe(800);
    expect(canvas.height).toBe(450);
    expect(camera.aspect).toBe(800 / 450);
    expect(camera.updateProjectionMatrix).toHaveBeenCalledOnce();
    expect(renderer.setSize).toHaveBeenCalledWith(800, 450, false);
    expect(renderer.setClearColor).toHaveBeenCalledWith(0x000000, 1);
    expect(renderer.clear).toHaveBeenCalledOnce();
    expect(renderer.render).toHaveBeenCalledWith(scene, camera);
  });
});
