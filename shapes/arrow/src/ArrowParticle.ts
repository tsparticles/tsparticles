import type { IArrowData } from "./IArrowData.js";

export interface ArrowParticle {
  bodyHeightFactor?: number;
  headWidthFactor?: number;
  heightFactor?: number;
  shapeData?: IArrowData;
}

export interface ArrowContainer {
  engine: {
    getRandomFn(): () => number;
  };
}
