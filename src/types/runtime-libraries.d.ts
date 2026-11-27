import type * as Three from "three";

declare global {
  const THREE: typeof Three;

  interface AmmoVector3 {
    x(): number;
    y(): number;
    z(): number;
  }

  interface AmmoQuaternion {
    x(): number;
    y(): number;
    z(): number;
    w(): number;
  }

  interface AmmoTransform {
    setIdentity(): void;
    setOrigin(value: AmmoVector3): void;
    setRotation(value: AmmoQuaternion): void;
    getOrigin(): AmmoVector3;
    getRotation(): AmmoQuaternion;
  }

  interface AmmoMotionState {
    getWorldTransform(target: AmmoTransform): void;
    setWorldTransform(transform: AmmoTransform): void;
  }

  interface AmmoCollisionShape {
    calculateLocalInertia(mass: number, inertia: AmmoVector3): void;
  }

  interface AmmoRigidBody {
    activate(): void;
    getAngularVelocity(): AmmoVector3;
    getCollisionFlags(): number;
    getLinearVelocity(): AmmoVector3;
    getMotionState(): AmmoMotionState;
    getWorldTransform(target: AmmoTransform): void;
    setActivationState(state: number): void;
    setAngularVelocity(velocity: AmmoVector3): void;
    setCollisionFlags(flags: number): void;
    setLinearVelocity(velocity: AmmoVector3): void;
    setRestitution(value: number): void;
    setUserPointer(value: object): void;
    setWorldTransform(transform: AmmoTransform): void;
  }

  interface AmmoContactManifold {
    getBody0(): object;
    getBody1(): object;
    getNumContacts(): number;
  }

  interface AmmoCollisionDispatcher {
    getManifoldByIndexInternal(index: number): AmmoContactManifold;
    getNumManifolds(): number;
  }

  interface AmmoDynamicsWorld {
    addRigidBody(body: AmmoRigidBody): void;
    getDispatcher(): AmmoCollisionDispatcher;
    removeRigidBody(body: AmmoRigidBody): void;
    setGravity(gravity: AmmoVector3): void;
    stepSimulation(timeStep: number, maxSubSteps: number): void;
  }

  interface AmmoTriangleMesh {
    addTriangle(a: AmmoVector3, b: AmmoVector3, c: AmmoVector3, removeDuplicateVertices: boolean): void;
  }

  interface AmmoApi {
    readonly ACTIVE_TAG: number;
    readonly DISABLE_DEACTIVATION: number;
    readonly btBoxShape: new (halfExtents: AmmoVector3) => AmmoCollisionShape;
    readonly btBvhTriangleMeshShape: new (mesh: AmmoTriangleMesh, quantized: boolean, buildBvh: boolean) => AmmoCollisionShape;
    readonly btCollisionDispatcher: new (configuration: object) => AmmoCollisionDispatcher;
    readonly btCylinderShape: new (halfExtents: AmmoVector3) => AmmoCollisionShape;
    readonly btDbvtBroadphase: new () => object;
    readonly btDefaultCollisionConfiguration: new () => object;
    readonly btDefaultMotionState: new (transform: AmmoTransform) => AmmoMotionState;
    readonly btDiscreteDynamicsWorld: new (
      dispatcher: AmmoCollisionDispatcher,
      broadphase: object,
      solver: object,
      configuration: object
    ) => AmmoDynamicsWorld;
    readonly btQuaternion: new (x: number, y: number, z: number, w: number) => AmmoQuaternion;
    readonly btRigidBody: new (constructionInfo: object) => AmmoRigidBody;
    readonly btRigidBodyConstructionInfo: new (
      mass: number,
      motionState: AmmoMotionState,
      shape: AmmoCollisionShape,
      inertia: AmmoVector3
    ) => object;
    readonly btSequentialImpulseConstraintSolver: new () => object;
    readonly btTransform: new () => AmmoTransform;
    readonly btTriangleMesh: new () => AmmoTriangleMesh;
    readonly btVector3: new (x: number, y: number, z: number) => AmmoVector3;
    castObject(value: object, type: unknown): AmmoRigidBody;
    destroy(value: object): void;
    getPointer(value: object): number;
  }

  type AmmoFactory = () => Promise<AmmoApi>;
  const Ammo: AmmoApi;

  interface Window {
    THREE: typeof Three;
    Ammo: unknown;
    currentEventType: string | null;
  }
}

export {};
