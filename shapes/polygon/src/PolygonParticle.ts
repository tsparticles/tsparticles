import type { IPolygonShape } from "./IPolygonShape.js";

/** Particle fields used by polygon shape initialization and drawing. */
export interface PolygonParticle {
  container: {
    engine: {
      getRandomFn(): () => number;
    };
  };
  shapeData?: IPolygonShape;
  sides: number;
}
