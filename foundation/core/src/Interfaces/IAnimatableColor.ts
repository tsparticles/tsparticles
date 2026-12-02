import type { IColorAnimation } from "./IColorAnimation.js";
import type { IOklchAnimation } from "./IOklchAnimation.js";
import type { IOptionsColor } from "./IOptionsColor.js";

/** Color options with OKLCH animation settings. */
export interface IAnimatableColor extends IOptionsColor {
  animation: IColorAnimation | IOklchAnimation;
}
