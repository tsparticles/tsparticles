import type { IRangeColor } from "@tsparticles/core";

/** Light shadow options */
export interface ILightShadow {
  /** The shadow color */
  color: string | IRangeColor;
  /** The shadow length */
  length: number;
}
