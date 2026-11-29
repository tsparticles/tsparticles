import type { RangeValue, SingleOrMultiple } from "@tsparticles/core";
import type { IEmojiShape } from "./IEmojiShape.js";

export interface EmojiParticle {
  emojiDataKey?: string;
  randomIndexData?: number;
  shapeData?: IEmojiShape;
  size: {
    value: RangeValue;
  };
}

export interface EmojiContainer {
  actualOptions: {
    particles: {
      shape: {
        options: Record<string, SingleOrMultiple<IEmojiShape> | undefined>;
        type: SingleOrMultiple<string>;
      };
    };
  };
  canvas: {
    render: {
      settings?: CanvasRenderingContext2DSettings;
    };
  };
  engine: {
    getRandomFn(): () => number;
  };
}
