import type { IShapeValues, RangeValue } from "@tsparticles/core";

export interface ISquircleData extends IShapeValues {
  exponent?: RangeValue;
  steps?: RangeValue;
}
