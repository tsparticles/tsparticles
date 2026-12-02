import type { IShapeValues, RangeValue } from "@tsparticles/core";

export interface IRoundedPolygonShape extends IShapeValues {
  radius?: number;
  sides?: RangeValue;
}
