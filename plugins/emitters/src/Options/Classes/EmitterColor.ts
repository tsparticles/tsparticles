import {
  OklchAnimation,
  OptionsColor,
  type RecursivePartial,
} from "@tsparticles/core";
import type { IEmitterAnimatableColor } from "../Interfaces/IEmitter.js";

/** Animatable color options owned by the emitters package. */
export class EmitterColor
  extends OptionsColor
  implements IEmitterAnimatableColor
{
  animation = new OklchAnimation();

  protected override doLoad(
    data: RecursivePartial<IEmitterAnimatableColor>,
  ): void {
    super.doLoad(data);
    this.animation.load(data.animation);
  }
}
