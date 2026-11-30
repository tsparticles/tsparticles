import type { HdrMode, IDimension } from "@tsparticles/core";
import type { BackgroundMask } from "./Options/Classes/BackgroundMask.js";
import type { IBackgroundMask } from "./Options/Interfaces/IBackgroundMask.js";

export interface IBackgroundMaskOptions {
  backgroundMask?: IBackgroundMask;
}

export interface BackgroundMaskOptions {
  backgroundMask?: BackgroundMask;
}

export interface BackgroundMaskContainer {
  actualOptions: BackgroundMaskOptions;
  canvas: {
    render: {
      canvasClear(): void;
      draw(
        callback: (
          context: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D,
        ) => void,
      ): void;
      paintBase(style?: string): void;
      paintImage(image: HTMLImageElement, opacity: number): void;
    };
    size: IDimension;
  };
  engine: { getLogger(): { warning(message: string): void } };
  hdr: boolean;
  hdrMode?: HdrMode;
  outputColorSpace?: PredefinedColorSpace;
  peakNits?: number;
}
