import {
  AnimationOptions,
  RangedAnimationOptions,
} from "./AnimationOptions.js";
import type {
  IAnimationValueWithRandom,
  IValueWithRandom,
} from "../Interfaces/IValueWithRandom.js";
import type { IRangedAnimationValueWithRandom } from "../Interfaces/IRangedAnimationValueWithRandom.js";
import { OptionLoader } from "./OptionLoader.js";
import type { RangeValue } from "../Types/RangeValue.js";
import type { RecursivePartial } from "../Types/RecursivePartial.js";
import { isNull } from "../Utils/TypeUtils.js";
import { setRangeValue } from "../Utils/RangeUtils.js";

/** A value that can be loaded as a number or range. */
export class ValueWithRandom
  extends OptionLoader<IValueWithRandom>
  implements IValueWithRandom
{
  value: RangeValue = 0;

  protected doLoad(data: RecursivePartial<IValueWithRandom>): void {
    if (!isNull(data.value)) {
      this.value = setRangeValue(data.value);
    }
  }
}

/** A random value with animation options. */
export class AnimationValueWithRandom
  extends ValueWithRandom
  implements IAnimationValueWithRandom
{
  readonly animation = new AnimationOptions();

  protected override doLoad(
    data: RecursivePartial<IAnimationValueWithRandom>,
  ): void {
    super.doLoad(data);

    if (data.animation !== undefined) {
      this.animation.load(data.animation);
    }
  }
}

/** A random value with ranged animation options. */
export class RangedAnimationValueWithRandom
  extends AnimationValueWithRandom
  implements IRangedAnimationValueWithRandom
{
  override readonly animation = new RangedAnimationOptions();
}
