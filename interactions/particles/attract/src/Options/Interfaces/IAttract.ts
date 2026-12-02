import type { ICoordinates, RangeValue } from "@tsparticles/core";

/**
 */
export interface IAttract {
  distance: RangeValue;

  enable: boolean;

  rotate: ICoordinates;
}
