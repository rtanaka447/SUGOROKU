import type * as ThreeTypes from "three";

export interface CanvasSurface {
  style: Pick<CSSStyleDeclaration, 'width' | 'height'>;
  clientWidth: number;
  clientHeight: number;
  width: number;
  height: number;
}

export interface CanvasCamera {
  aspect: number;
  updateProjectionMatrix(): void;
}

export interface CanvasRenderer {
  setSize(width: number, height: number, updateStyle?: boolean): void;
  setClearColor(color: number, alpha?: number): void;
  clear(): void;
  render(scene: object, camera: CanvasCamera): void;
}

// Canvasサイズ更新処理
export function resizeCanvasToFit(canvas: HTMLCanvasElement, camera: ThreeTypes.PerspectiveCamera, renderer: ThreeTypes.WebGLRenderer, scene: ThreeTypes.Scene): void;
export function resizeCanvasToFit(canvas: CanvasSurface, camera: CanvasCamera, renderer: CanvasRenderer, scene: object): void;
export function resizeCanvasToFit(
  canvas: CanvasSurface | HTMLCanvasElement,
  camera: CanvasCamera | ThreeTypes.PerspectiveCamera,
  renderer: CanvasRenderer | ThreeTypes.WebGLRenderer,
  scene: object | ThreeTypes.Scene
): void {
  canvas.style.width = "";
  canvas.style.height = "";

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  canvas.width = width;
  canvas.height = height;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  renderer.render(scene as never, camera as never);
}
