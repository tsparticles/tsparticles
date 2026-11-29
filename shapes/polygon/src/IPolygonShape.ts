import type { IShapeValues, RangeValue } from "@tsparticles/core";

export interface IPolygonShape extends IShapeValues {
  sides: RangeValue;
}
