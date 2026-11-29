import {
  type IOptionsColor,
  OklchAnimation,
  OptionsColor,
  type RecursivePartial,
} from "@tsparticles/core";
import type { IEmitterAnimatableColor } from "../Interfaces/IEmitter.js";

/** Animatable color options owned by the emitters package. */
export class EmitterColor implements IEmitterAnimatableColor {
  animation = new OklchAnimation();
  value: IOptionsColor["value"] = "";

  load(data?: RecursivePartial<IEmitterAnimatableColor>): void {
    if (!data) {
      return;
    }

    if (data.value !== undefined) {
      this.value = OptionsColor.create(undefined, data).value;
    }

    this.animation.load(data.animation);
  }
}
