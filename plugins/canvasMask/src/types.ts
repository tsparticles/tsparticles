import type {
  ICoordinates,
  IDimension,
  IRgba,
  RecursivePartial,
} from "@tsparticles/core";
import type { CanvasMask } from "./Options/Classes/CanvasMask.js";
import type { ICanvasMask } from "./Options/Interfaces/ICanvasMask.js";

/** Canvas mask options interface */
export interface ICanvasMaskOptions {
  /** The canvas mask options */
  canvasMask?: ICanvasMask;
}

/** Canvas mask options */
export interface CanvasMaskOptions {
  /** The canvas mask options */
  canvasMask?: CanvasMask;
  particles: { number: { value: number } };
}

/** Canvas mask container type */
export interface CanvasMaskContainer {
  /** The canvas mask options */
  actualOptions: CanvasMaskOptions;
  canvas: {
    render: { settings?: CanvasRenderingContext2DSettings };
    size: IDimension;
  };
  engine: { getRandomFn(): () => number };
  particles: {
    addParticle(
      position: ICoordinates,
      options: RecursivePartial<CanvasMaskParticleOptions>,
    ): unknown;
  };
}

/** Particle fields written by the canvas mask plugin. */
export interface CanvasMaskParticleOptions {
  opacity?: { value: number };
  paint?: {
    fill?: {
      color?: { value: IRgba & { colorSpace: "display-p3" | "srgb" } };
      enable?: boolean;
    };
  };
}
