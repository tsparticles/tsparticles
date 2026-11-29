import type { IAnimation } from "./IAnimation.js";
import type { RangeValue } from "../Types/RangeValue.js";

/** Animation settings for one OKLCH color channel. */
export interface IColorAnimation extends IAnimation {
  max: number;
  min: number;
  offset: RangeValue;
}
