import type { ISpiralData } from "./ISpiralData.js";

export interface SpiralParticle {
  shapeData?: ISpiralData;
  spiralInnerRadius?: number;
  spiralLineSpacing?: number;
  spiralWidthFactor?: number;
}

export interface SpiralContainer {
  engine: {
    getRandomFn(): () => number;
  };
  retina: {
    pixelRatio: number;
  };
}
