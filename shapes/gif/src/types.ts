import type { GIF } from "./GifUtils/Types/GIF.js";

export interface GifParticle {
  destroyed: boolean;
  gifCanvas?: OffscreenCanvas;
  gifCanvasContext?: OffscreenCanvasRenderingContext2D;
  gifCanvasFrame?: number;
  gifData?: GIF;
  gifFrame?: number;
  gifLoopCount?: number;
  gifPreviousCanvas?: ImageData;
  gifTime?: number;
  shape: string;
  shapeData?: unknown;
}

export interface GifContainer {
  canvas: {
    render: {
      settings?: CanvasRenderingContext2DSettings;
    };
  };
  destroyed: boolean;
  engine: {
    getLogger(): {
      error(message: string, error?: unknown): void;
    };
  };
  particles: {
    filter(predicate: (particle: GifParticle) => boolean): GifParticle[];
  };
}
