import { loadDiceFace } from './diceEnvironment.ts';
import { RoundedBoxGeometry } from '../libs/three/geometries/RoundedBoxGeometry.js';
import type * as ThreeTypes from "three";
import { Mesh } from "../libs/three/build/three.module.js";

export interface DiceBodyData {
  mesh: ThreeTypes.Mesh;
  body: AmmoRigidBody;
  _rolled: boolean;
  _stopped: boolean;
  _value: number | null;
  id: number;
}

// サイコロを物理オブジェクトとして登録
export function createDice(scene: ThreeTypes.Scene, physicsWorld: AmmoDynamicsWorld, loader: ThreeTypes.TextureLoader): DiceBodyData {
  const size = 1;
  const diceGeometry = new RoundedBoxGeometry(size, size, size, 4, 0.2);
  const diceMaterials = [
    loadDiceFace("images/dice1.png", loader),
    loadDiceFace("images/dice6.png", loader),
    loadDiceFace("images/dice3.png", loader),
    loadDiceFace("images/dice4.png", loader),
    loadDiceFace("images/dice2.png", loader),
    loadDiceFace("images/dice5.png", loader)
  ]; // 画像付き材質
  const mesh = new Mesh(diceGeometry, diceMaterials);
  scene.add(mesh);

  const shape = new Ammo.btBoxShape(new Ammo.btVector3(size / 2, size / 2, size / 2));
  const transform = new Ammo.btTransform();
  transform.setIdentity();
  transform.setOrigin(new Ammo.btVector3(0, 7, 0)); // 高い位置から落とす

  const mass = 5;
  const localInertia = new Ammo.btVector3(0, 0, 0);
  shape.calculateLocalInertia(mass, localInertia);

  const motionState = new Ammo.btDefaultMotionState(transform);
  const rbInfo = new Ammo.btRigidBodyConstructionInfo(mass, motionState, shape, localInertia);
  const diceBody = new Ammo.btRigidBody(rbInfo);
  diceBody.setRestitution(0.9); // 反発係数
  
  const diceData = {} as DiceBodyData;
  diceBody.setUserPointer(diceData);

  physicsWorld.addRigidBody(diceBody);

  diceData.mesh = mesh;
  diceData.body = diceBody;
  diceData._rolled = false;
  diceData._stopped = false;
  diceData._value = 0;
  diceData.id = Ammo.getPointer(diceBody);

  diceBody.setActivationState(Ammo.DISABLE_DEACTIVATION);

  return diceData;
}

// サイコロの静止判定
interface AmmoVector3Like {
  x(): number;
  y(): number;
  z(): number;
}

interface AmmoRigidBodyLike {
  getLinearVelocity(): AmmoVector3Like;
  getAngularVelocity(): AmmoVector3Like;
}

export function isDiceStopped(diceBody: AmmoRigidBodyLike): boolean {
  const linear = diceBody.getLinearVelocity();
  const angular = diceBody.getAngularVelocity();

  const linearSpeed = Math.sqrt(linear.x() ** 2 + linear.y() ** 2 + linear.z() ** 2);
  const angularSpeed = Math.sqrt(angular.x() ** 2 + angular.y() ** 2 + angular.z() ** 2);

  return linearSpeed < 0.05 && angularSpeed < 0.05;
}
