import type {
  IRangeHsl,
  IRangeHsv,
  IRangeHwb,
  IRangeLab,
  IRangeLch,
  IRangeOklab,
  IRangeOklch,
  IRangeRgb,
  IRangeValueColor,
} from "../Interfaces/ColorTypes.js";
import { isNull, isString } from "../Utils/TypeUtils.js";
import type { IOptionsColor } from "../Interfaces/IOptionsColor.js";
import { OptionLoader } from "./OptionLoader.js";
import type { RecursivePartial } from "../Types/RecursivePartial.js";
import type { SingleOrMultiple } from "../Types/SingleOrMultiple.js";
import { deepExtend } from "../Utils/ObjectUtils.js";

/** Options class for color values. */
export class OptionsColor
  extends OptionLoader<IOptionsColor>
  implements IOptionsColor
{
  value: SingleOrMultiple<
    | SingleOrMultiple<string>
    | IRangeValueColor
    | IRangeRgb
    | IRangeHsl
    | IRangeHsv
    | IRangeHwb
    | IRangeLab
    | IRangeLch
    | IRangeOklab
    | IRangeOklch
  > = "";

  /** Creates a color options instance from optional source and data. */
  static create(
    source?: OptionsColor,
    data?: SingleOrMultiple<string> | RecursivePartial<IOptionsColor>,
  ): OptionsColor {
    const color = new OptionsColor();

    color.load(source);

    if (data !== undefined) {
      if (isString(data) || Array.isArray(data)) {
        color.load({ value: data });
      } else {
        color.load(data);
      }
    }

    return color;
  }

  protected doLoad(data: RecursivePartial<IOptionsColor>): void {
    if (!isNull(data.value)) {
      this.value = deepExtend(undefined, data.value) as typeof this.value;
    }
  }
}
