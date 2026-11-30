import type {
  IAnimationParticle,
  IParticleNumericValueAnimation,
} from "@tsparticles/core";
import type { IRotate } from "./Options/Interfaces/IRotate.js";
import type { Rotate } from "./Options/Classes/Rotate.js";

/** Particle options used by the rotate updater. */
export interface IRotateParticlesOptions {
  rotate?: IRotate;
}

/** Loaded particle options used by the rotate updater. */
export interface RotateParticlesOptions {
  rotate?: Rotate;
}

/** Particle fields used by the rotate updater. */
export interface RotateParticle extends IAnimationParticle {
  destroyed: boolean;
  isRotating?: boolean;
  options: RotateParticlesOptions;
  pathRotation?: boolean;
  rotate?: IParticleNumericValueAnimation;
  rotation: number;
  spawning: boolean;
}

/** Container fields used by the rotate updater. */
export interface RotateContainer {
  engine: {
    getRandom(): number;
    getRandomFn(): () => number;
  };
  retina: {
    reduceFactor: number;
  };
}
