import type { IShapeValues, RangeValue } from "@tsparticles/core";

export interface ISpiralData extends IShapeValues {
  innerRadius?: RangeValue;
  lineSpacing?: RangeValue;
  widthFactor?: RangeValue;
}
