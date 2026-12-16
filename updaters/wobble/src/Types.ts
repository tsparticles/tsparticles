import type { ICoordinates } from "@tsparticles/core";
import type { IWobble } from "./Options/Interfaces/IWobble.js";
import type { Wobble } from "./Options/Classes/Wobble.js";

/**
 * Particle wobble data
 */
export interface IParticleWobble {
  /** Current wobble angle */
  angle: number;
  /** Wobble angle speed */
  angleSpeed: number;
  /** Wobble movement speed */
  moveSpeed: number;
}

/**
 * Wobble particle extension type
 */
export interface WobbleParticle {
  destroyed: boolean;
  options: WobbleParticlesOptions;
  position: ICoordinates;

  /**
   * Particle retina cached options
   */
  retina: {
    pixelRatio: number;
    /**
     * The particle maximum wobble distance
     */
    wobbleDistance?: number;
  };

  spawning: boolean;
  wobble?: IParticleWobble;
}

export interface IWobbleParticlesOptions {
  wobble?: IWobble;
}

export interface WobbleParticlesOptions {
  wobble?: Wobble;
}

export interface WobbleContainer {
  engine: {
    getRandom(): number;
    getRandomFn(): () => number;
  };
  retina: {
    pixelRatio: number;
    reduceFactor: number;
  };
}
