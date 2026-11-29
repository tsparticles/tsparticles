import type { AnimationMode } from "../Enums/Modes/AnimationMode.js";
import type { RangeValue } from "../Types/RangeValue.js";
import type { StartValueType } from "../Enums/Types/StartValueType.js";

/** Base animation settings. */
export interface IAnimation {
  count: RangeValue;
  decay: RangeValue;
  delay: RangeValue;
  enable: boolean;
  speed: RangeValue;
  sync: boolean;
}

/** Animation settings that choose a mode and starting value. */
export interface IRangedAnimation extends IAnimation {
  mode: AnimationMode | keyof typeof AnimationMode;
  startValue: StartValueType | keyof typeof StartValueType;
}
