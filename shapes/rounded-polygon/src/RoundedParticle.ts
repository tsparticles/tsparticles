import type { IRoundedPolygonShape } from "./IRoundedPolygonShape.js";

export interface RoundedParticle {
  borderRadius?: number;
  container: {
    engine: {
      getRandomFn(): () => number;
    };
  };
  shapeData?: IRoundedPolygonShape;
  sides: number;
}

export interface RoundedContainer {
  engine: {
    getRandomFn(): () => number;
  };
  retina: {
    pixelRatio: number;
  };
}
