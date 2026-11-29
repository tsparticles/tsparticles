import type {
  IAnimationParticle,
  ICoordinates,
  IDimension,
} from "@tsparticles/core";
import type { ILife } from "./Options/Interfaces/ILife.js";
import type { Life } from "./Options/Classes/Life.js";

/** Particle life animation interface */
export interface IParticleLife {
  /** Number of life cycles remaining */
  count: number;
  /** Delay between life cycles */
  delay: number;
  /** Current delay time */
  delayTime: number;
  /** Duration of each life cycle */
  duration: number;
  /** Current life time */
  time: number;
}

/** Life particles options interface */
export interface ILifeParticlesOptions {
  /** Life options */
  life?: ILife;
}

/** Life particles options */
export interface LifeParticlesOptions {
  /** Life options */
  life?: Life;
}

/** Life particle extension type */
export interface LifeParticle extends IAnimationParticle {
  container: LifeContainer;
  destroyed: boolean;
  /** Life animation state */
  life?: IParticleLife;
  /** Life particles options */
  options: LifeParticlesOptions;
  position: ICoordinates;
  spawning: boolean;
  reset(): void;
}

export interface LifeContainer {
  canvas: {
    size: IDimension;
  };
  engine: {
    getRandom(): number;
    getRandomFn(): () => number;
  };
  retina: {
    reduceFactor: number;
  };
}
