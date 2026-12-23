import type { IStarShape } from "./IStarShape.js";

export interface StarParticle {
  container: {
    engine: {
      getRandomFn(): () => number;
    };
  };
  shapeData?: IStarShape;
  sides: number;
  starInset?: number;
}

export interface StarContainer {
  engine: {
    getRandomFn(): () => number;
  };
}
