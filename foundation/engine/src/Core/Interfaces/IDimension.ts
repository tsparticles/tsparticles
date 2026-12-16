import type { IDimension as ICoreDimension } from "@tsparticles/core";
import type { PixelMode } from "../../Enums/Modes/PixelMode.js";

/** Dimensions with width and height */
export interface IDimension extends ICoreDimension {}

/** Dimensions with pixel mode */
export interface IDimensionWithMode extends IDimension {
  /** Pixel mode (precise or percent) */
  mode: PixelMode | keyof typeof PixelMode;
}
