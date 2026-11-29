import {
  type IAnimation,
  type IOptionLoader,
  type RangeValue,
  type RecursivePartial,
  RotateDirection,
  type RotateDirectionAlt,
  isNull,
  loadProperty,
  loadRangeProperty,
} from "@tsparticles/core";
import { GradientAngleAnimation } from "./GradientAngleAnimation.js";
import type { IAnimatable } from "../Interfaces/IAnimatable.js";
import type { IGradientAngle } from "../Interfaces/Gradients.js";

/** Gradient angle options class */
export class GradientAngle
  implements
    IGradientAngle,
    IAnimatable<IAnimation>,
    IOptionLoader<IGradientAngle & IAnimatable<IAnimation>>
{
  /** Angle animation */
  readonly animation = new GradientAngleAnimation();
  /** Angle direction */
  direction:
    RotateDirection | keyof typeof RotateDirection | RotateDirectionAlt =
    RotateDirection.clockwise;

  /** Angle value */
  value: RangeValue = 0;
  /** GradientAngle constructor */

  /**
   * Loads the gradient angle from data
   * @param data - The data to handle
   */
  load(
    data?: RecursivePartial<IGradientAngle & IAnimatable<IAnimation>>,
  ): void {
    if (isNull(data)) {
      return;
    }

    this.animation.load(data.animation);

    loadRangeProperty(this, "value", data.value);
    loadProperty(this, "direction", data.direction);
  }
}
