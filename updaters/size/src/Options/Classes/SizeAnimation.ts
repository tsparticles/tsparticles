import {
  DestroyType,
  type IOptionLoader,
  RangedAnimationOptions,
  type RecursivePartial,
  isNull,
  loadProperty,
} from "@tsparticles/core";
import type { ISizeAnimation } from "../Interfaces/ISizeAnimation.js";

/**
 * Size animation options.
 */
export class SizeAnimation
  extends RangedAnimationOptions
  implements ISizeAnimation, IOptionLoader<ISizeAnimation>
{
  destroy: DestroyType | keyof typeof DestroyType = DestroyType.none;

  override load(data?: RecursivePartial<ISizeAnimation>): void {
    super.load(data);

    if (isNull(data)) {
      return;
    }

    loadProperty(this, "destroy", data.destroy);
  }
}
