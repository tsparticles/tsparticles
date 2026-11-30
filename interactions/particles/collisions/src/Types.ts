import type {
  ICoordinates,
  IDelta,
  IDimension,
  IValueWithRandom,
  RecursivePartial,
  Vector,
  Vector3d,
} from "@tsparticles/core";
import type {
  IInteractivityParticlesOptions,
  InteractivityParticlesOptions,
  InteractivityRuntimeContainer,
  InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import type { Collisions } from "./Options/Classes/Collisions.js";
import type { ICollisions } from "./Options/Interfaces/ICollisions.js";

export interface IParticlesBounce {
  horizontal: IValueWithRandom;
  vertical: IValueWithRandom;
}

export type ICollisionContainer = Omit<
  InteractivityRuntimeContainer,
  "canvas" | "engine" | "particles"
> & {
  canvas: InteractivityRuntimeContainer["canvas"] & { size: IDimension };
  engine: InteractivityRuntimeContainer["engine"];
  particles: Omit<
    InteractivityRuntimeContainer["particles"],
    "array" | "grid"
  > & {
    array: CollisionParticle[];
    grid: Omit<
      InteractivityRuntimeContainer["particles"]["grid"],
      "queryCircle"
    > & {
      queryCircle: (
        position: ICoordinates,
        radius: number,
        condition?: (particle: CollisionParticle) => boolean,
        result?: CollisionParticle[],
      ) => CollisionParticle[];
    };
  };
  retina: { pixelRatio: number };
};

export type CollisionParticle = InteractivityRuntimeParticle & {
  container: ICollisionContainer;
  destroy: () => void;
  destroyed: boolean;
  getMass: () => number;
  getPosition: () => Vector3d;
  getRadius: () => number;
  id: number;
  options: InteractivityRuntimeParticle["options"] & {
    bounce: IParticlesBounce;
    collisions?: Collisions;
  };
  position: Vector3d & { setTo: (value: ICoordinates) => void };
  size: { value: number };
  spawning: boolean;
  unbreakable?: boolean;
  velocity: Vector & { getLengthSq: () => number; length: number };
};

export type IParticlesCollisionOptions = IInteractivityParticlesOptions & {
  collisions?: ICollisions;
};

export type ParticlesCollisionOptions = InteractivityParticlesOptions & {
  collisions?: Collisions;
};

export type CollisionDelta = IDelta;

export type PartialCollisionOptions =
  RecursivePartial<IParticlesCollisionOptions>;
