import { type IAnimation, OklchAnimation, OptionsColor, type RecursivePartial } from "@tsparticles/core";
import type { IEmitterAnimatableColor } from "../Interfaces/IEmitter.js";

/** Animatable color options owned by the emitters package. */
export class EmitterColor extends OptionsColor implements IEmitterAnimatableColor {
  animation = new OklchAnimation();

  protected override doLoad(data: RecursivePartial<IEmitterAnimatableColor>): void {
    super.doLoad(data);

    const colorAnimation = data.animation;

    if (
      colorAnimation &&
      "enable" in colorAnimation &&
      !("h" in colorAnimation) &&
      !("c" in colorAnimation) &&
      !("l" in colorAnimation)
    ) {
      this.animation.h.load(colorAnimation as RecursivePartial<IAnimation>);

      return;
    }

    this.animation.load(colorAnimation);
  }
}
