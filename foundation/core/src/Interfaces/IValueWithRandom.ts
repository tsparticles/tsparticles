import type { IAnimation } from "./IAnimation.js";
import type { RangeValue } from "../Types/RangeValue.js";

/** A value that can be fixed or sampled from a range. */
export interface IValueWithRandom {
  value: RangeValue;
}

/** A random value with animation settings. */
export interface IAnimationValueWithRandom extends IValueWithRandom {
  animation: IAnimation;
}
