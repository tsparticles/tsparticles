import type { IShapeValues, RangeValue } from "@tsparticles/core";

export interface ICogData extends IShapeValues {
  holeRadius?: RangeValue;
  innerRadius?: RangeValue;
  innerTaper?: RangeValue;
  notches?: RangeValue;
  outerTaper?: RangeValue;
}
