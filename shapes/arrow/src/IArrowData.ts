import type { IShapeValues, RangeValue } from "@tsparticles/core";

export interface IArrowData extends IShapeValues {
  bodyHeightFactor?: RangeValue;
  headWidthFactor?: RangeValue;
  heightFactor?: RangeValue;
}
