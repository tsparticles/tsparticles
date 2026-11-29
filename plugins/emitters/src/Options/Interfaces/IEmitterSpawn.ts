import type { IEmitterAnimatableColor } from "./IEmitter.js";
import type { RangeValue } from "@tsparticles/core";

export interface IEmitterFill {
  color?: IEmitterAnimatableColor;
  enable: boolean;
  opacity: RangeValue;
}

export interface IEmitterStroke {
  color?: IEmitterAnimatableColor;
  opacity?: RangeValue;
  width: RangeValue;
}

/** The emitter spawn options */
export interface IEmitterSpawn {
  /** The emitter spawn fill */
  fill?: IEmitterFill;

  /** The emitter spawn stroke */
  stroke?: IEmitterStroke;
}
