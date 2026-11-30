import type {
  IAnimationParticle,
  IParticleNumericValueAnimation,
} from "@tsparticles/core";
import type { ISize } from "./Options/Interfaces/ISize.js";
import type { Size } from "./Options/Classes/Size.js";

export interface SizeParticlesOptions {
  size?: Size;
}

export interface ISizeParticlesOptions {
  size?: ISize;
}

export interface SizeParticle extends IAnimationParticle {
  destroyed: boolean;
  options: SizeParticlesOptions;
  retina: {
    sizeAnimationSpeed: number;
  };
  size: IParticleNumericValueAnimation;
  spawning: boolean;
}

export interface SizeContainer {
  engine: {
    getRandom(): number;
    getRandomFn(): () => number;
  };
  retina: {
    pixelRatio: number;
    reduceFactor: number;
  };
}
