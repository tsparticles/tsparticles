import type { IAnimation, IRangedAnimation } from "../Interfaces/IAnimation.js";
import { loadProperty, loadRangeProperty } from "../Utils/OptionUtils.js";
import { AnimationMode } from "../Enums/Modes/AnimationMode.js";
import { OptionLoader } from "./OptionLoader.js";
import type { RangeValue } from "../Types/RangeValue.js";
import type { RecursivePartial } from "../Types/RecursivePartial.js";
import { StartValueType } from "../Enums/Types/StartValueType.js";

/** Base animation option values. */
export class AnimationOptions
  extends OptionLoader<IAnimation>
  implements IAnimation
{
  count: RangeValue = 0;
  decay: RangeValue = 0;
  delay: RangeValue = 0;
  enable = false;
  speed: RangeValue = 1;
  sync = false;

  protected doLoad(data: RecursivePartial<IAnimation>): void {
    loadRangeProperty(this, "count", data.count);
    loadRangeProperty(this, "decay", data.decay);
    loadRangeProperty(this, "delay", data.delay);
    loadProperty(this, "enable", data.enable);
    loadRangeProperty(this, "speed", data.speed);
    loadProperty(this, "sync", data.sync);
  }
}

/** Animation options with mode and start-value settings. */
export class RangedAnimationOptions
  extends AnimationOptions
  implements IRangedAnimation
{
  mode: AnimationMode | keyof typeof AnimationMode = AnimationMode.auto;
  startValue: StartValueType | keyof typeof StartValueType =
    StartValueType.random;

  protected override doLoad(data: RecursivePartial<IRangedAnimation>): void {
    super.doLoad(data);
    loadProperty(this, "mode", data.mode);
    loadProperty(this, "startValue", data.startValue);
  }
}
