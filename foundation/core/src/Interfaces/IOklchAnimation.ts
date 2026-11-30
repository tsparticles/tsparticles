import type { IColorAnimation } from "./IColorAnimation.js";

/** Animation settings for canonical OKLCH color channels. */
export interface IOklchAnimation {
  c: IColorAnimation;
  h: IColorAnimation;
  l: IColorAnimation;
}
