import type { IAnimationValueWithRandom } from "./IValueWithRandom.js";
import type { IRangedAnimation } from "./IAnimation.js";

/** Structural ranged animation options consumed by extension helpers. */
export interface IRangedAnimationValueWithRandom extends IAnimationValueWithRandom {
  animation: IRangedAnimation;
}
