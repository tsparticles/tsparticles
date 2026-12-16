import type { AnimationStatus } from "../Enums/AnimationStatus.js";
import type { RangeValue } from "../Types/RangeValue.js";

/** Particle value animation state. */
export interface IParticleValueAnimation<T> {
  decay?: number;
  delayTime?: number;
  enable: boolean;
  initialValue?: number;
  loops?: number;
  maxLoops?: number;
  status?: AnimationStatus;
  time?: number;
  value: T;
  velocity?: number;
}

/** Particle numeric value animation state with min/max bounds. */
export interface IParticleNumericValueAnimation extends IParticleValueAnimation<number> {
  max: number;
  min: number;
}

/** Particle color channel animation state with an optional random offset. */
export interface IParticleColorAnimation extends IParticleNumericValueAnimation {
  offset?: RangeValue;
}
