import type { ISquircleData } from "./ISquircleData.js";

export interface SquircleParticle {
  shapeData?: ISquircleData;
  squircleExponent?: number;
  squircleSteps?: number;
}

export interface SquircleContainer {
  engine: {
    getRandomFn(): () => number;
  };
}
