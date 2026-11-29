import type { IRoundedRectData } from "./IRoundedRectData.js";

export interface RoundedParticle {
  borderRadius?: number;
  shapeData?: IRoundedRectData;
}

export interface RoundedRectContainer {
  engine: {
    getRandomFn(): () => number;
  };
  retina: {
    pixelRatio: number;
  };
}
