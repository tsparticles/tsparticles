import type {
  IAnimationParticle,
  IParticleNumericValueAnimation,
} from "@tsparticles/core";
import type { IOpacity } from "./Options/Interfaces/IOpacity.js";
import type { Opacity } from "./Options/Classes/Opacity.js";

export interface OpacityParticlesOptions {
  opacity?: Opacity;
}

export interface IOpacityParticlesOptions {
  opacity?: IOpacity;
}

export interface OpacityParticle extends IAnimationParticle {
  destroyed: boolean;
  opacity?: IParticleNumericValueAnimation;
  options: OpacityParticlesOptions;
  spawning: boolean;
}

export interface OpacityContainer {
  engine: {
    getRandom(): number;
    getRandomFn(): () => number;
  };
  retina: {
    reduceFactor: number;
  };
}
