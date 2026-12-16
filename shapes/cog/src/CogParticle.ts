import type { ICogData } from "./ICogData.js";

export interface CogParticle {
  cogHoleRadius?: number;
  cogInnerRadius?: number;
  cogInnerTaper?: number;
  cogNotches?: number;
  cogOuterTaper?: number;
  shapeData?: ICogData;
}

export interface CogContainer {
  engine: {
    getRandomFn(): () => number;
  };
}
