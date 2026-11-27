import { createDiceEnvironment } from './diceEnvironment.ts';
import { setupDiceController } from './diceController.ts';
import type * as ThreeTypes from "three";

export function init3DDice({
  canvas,
  physicsWorld,
  rigidBodies,
  diceObjects,
  loader,
  canRollRef,
  canJudgeDiceRef,
  onDiceStop,
  onPointerRelease,
  isDraggingRef
}: {
  canvas: HTMLCanvasElement;
  physicsWorld: AmmoDynamicsWorld;
  rigidBodies: import('./dicePhysics.ts').DiceBodyData[];
  diceObjects: import('./dicePhysics.ts').DiceBodyData[];
  loader: ThreeTypes.TextureLoader;
  canRollRef: { value: boolean };
  canJudgeDiceRef: { value: boolean };
  onDiceStop?: (value: number) => void;
  onPointerRelease?: (event: { isSwipe: boolean; dx: number; dy: number; pointer: ThreeTypes.Vector2 }) => void;
  isDraggingRef: { value: boolean };
}): { scene: ThreeTypes.Scene; renderer: ThreeTypes.WebGLRenderer; camera: ThreeTypes.PerspectiveCamera; canJudgeDiceRef: { value: boolean }; onDiceStop?: (value: number) => void } {
  const {
    scene,
    camera,
    renderer,
    rigidBodies: updatedRigidBodies
  } = createDiceEnvironment({ canvas, loader, physicsWorld, rigidBodies, diceObjects })!;

  setupDiceController({
    canvas,
    scene,
    camera,
    renderer,
    physicsWorld,
    rigidBodies: updatedRigidBodies,
    diceObjects,
    canRollRef,
    canJudgeDiceRef,
    onDiceStop,
    onPointerRelease,
    isDraggingRef
  });

  return { scene, renderer, camera, canJudgeDiceRef, onDiceStop };
}
