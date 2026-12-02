import type { IDimension, PixelMode } from "@tsparticles/core";

/** The emitter size options */
export interface IEmitterSize extends IDimension {
  /** The emitter size mode */
  mode: PixelMode | keyof typeof PixelMode;
}
