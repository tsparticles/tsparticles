import type { ITextShape } from "./ITextShape.js";
import type { SingleOrMultiple } from "@tsparticles/core";

export interface TextParticle {
  container: {
    engine: {
      getRandomFn(): () => number;
    };
  };
  maxTextLength?: number;
  randomIndexData?: number;
  shape?: string;
  shapeData?: ITextShape;
  textLines?: string[];
}

export interface TextContainer {
  actualOptions: {
    particles: {
      shape: {
        options: Record<string, SingleOrMultiple<ITextShape> | undefined>;
        type: SingleOrMultiple<string>;
      };
    };
  };
  engine: {
    getRandomFn(): () => number;
  };
}
