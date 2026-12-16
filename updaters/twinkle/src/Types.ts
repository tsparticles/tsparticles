import type { HdrMode } from "@tsparticles/core";
import type { ITwinkle } from "./Options/Interfaces/ITwinkle.js";
import type { Twinkle } from "./Options/Classes/Twinkle.js";

export interface TwinkeParticle {
  destroyed: boolean;
  options: TwinkleParticlesOptions & { zIndex: { opacityRate: number } };
  spawning: boolean;
  zIndexFactor: number;
}

export interface ITwinkleParticlesOptions {
  twinkle?: ITwinkle;
}

export interface TwinkleParticlesOptions {
  twinkle?: Twinkle;
}

export interface TwinkleContainer {
  engine: { getRandom(): number; getRandomFn(): () => number };
  hdr: boolean;
  hdrMode?: HdrMode;
  outputColorSpace?: PredefinedColorSpace;
  peakNits?: number;
}
