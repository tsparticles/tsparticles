import type {
  IAnimationParticle,
  IParticleNumericValueAnimation,
} from "@tsparticles/core";
import type { ITilt } from "./Options/Interfaces/ITilt.js";
import type { Tilt } from "./Options/Classes/Tilt.js";

export interface IParticleTiltValueAnimation extends IParticleNumericValueAnimation {
  cosDirection: number;
  sinDirection: number;
}

export interface TiltParticle extends IAnimationParticle {
  destroyed: boolean;
  options: TiltParticlesOptions;
  spawning: boolean;
  tilt?: IParticleTiltValueAnimation;
}

export interface ITiltParticlesOptions {
  tilt?: ITilt;
}

export interface TiltParticlesOptions {
  tilt?: Tilt;
}

export interface TiltContainer {
  engine: {
    getRandom(): number;
    getRandomFn(): () => number;
  };
  retina: {
    reduceFactor: number;
  };
}

export interface TiltTransformValues {
  b?: number;
  c?: number;
}
