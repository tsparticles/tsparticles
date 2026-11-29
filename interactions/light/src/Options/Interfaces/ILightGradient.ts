import type { IRangeColor } from "@tsparticles/core";

/** Light gradient options */
export interface ILightGradient {
  /** The start color of the gradient */
  start: string | IRangeColor;
  /** The stop color of the gradient */
  stop: string | IRangeColor;
}
