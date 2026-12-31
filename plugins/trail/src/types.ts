import type { HdrMode } from "@tsparticles/core";
import type { ITrail } from "./Options/Interfaces/ITrail.js";
import type { Trail } from "./Options/Classes/Trail.js";

export interface ITrailOptions {
  trail?: ITrail;
}

export interface TrailOptions {
  trail?: Trail;
  load(data?: object): void;
}

export interface TrailContainer {
  actualOptions: TrailOptions;
  canvas: {
    render: {
      paintBase(style: string): void;
      paintImage(image: HTMLImageElement | ImageBitmap, opacity: number): void;
    };
  };
  engine: { getLogger(): { error(error: unknown): void } };
  hdr: boolean;
  hdrMode?: HdrMode;
  outputColorSpace?: PredefinedColorSpace;
  peakNits?: number;
}
