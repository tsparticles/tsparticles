import type { IAnimatableColor } from "../Interfaces/IAnimatableColor.js";
import type { IColorAnimation } from "../Interfaces/IColorAnimation.js";
import type { IOklchAnimation } from "../Interfaces/IOklchAnimation.js";
import { OklchAnimation } from "./OklchAnimation.js";
import { OptionsColor } from "./OptionsColor.js";
import type { RecursivePartial } from "../Types/RecursivePartial.js";
import type { SingleOrMultiple } from "../Types/SingleOrMultiple.js";

/** Color options with normalized OKLCH channel animations. */
export class AnimatableColor extends OptionsColor implements IAnimatableColor {
  readonly animation = new OklchAnimation();

  static override create(
    source?: AnimatableColor,
    data?: SingleOrMultiple<string> | RecursivePartial<IAnimatableColor>,
  ): AnimatableColor {
    const color = new AnimatableColor();

    color.load(source);

    if (data !== undefined) {
      if (typeof data === "string" || Array.isArray(data)) {
        color.load({ value: data as SingleOrMultiple<string> });
      } else {
        color.load(data as RecursivePartial<IAnimatableColor>);
      }
    }

    return color;
  }

  protected override doLoad(data: RecursivePartial<IAnimatableColor>): void {
    super.doLoad(data);

    const colorAnimation = data.animation as RecursivePartial<
      IColorAnimation | undefined
    >;

    if (colorAnimation !== undefined) {
      if ("s" in colorAnimation) {
        throw new Error(
          "HSL color animation is not supported in v5; migrate animation.s to an explicit OKLCH animation.c value.",
        );
      }

      if (colorAnimation.enable === undefined) {
        this.animation.load(data.animation as IOklchAnimation);
      } else {
        this.animation.h.load(colorAnimation);
      }
    }
  }
}
