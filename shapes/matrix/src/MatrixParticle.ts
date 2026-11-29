import type { IMatrixOptions } from "./IMatrixOptions.js";

export interface MatrixParticle {
  container: {
    engine: {
      getRandomFn(): () => number;
    };
  };
  shapeData?: IMatrixOptions;
}
