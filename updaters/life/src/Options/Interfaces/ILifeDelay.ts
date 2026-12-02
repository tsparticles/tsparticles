import type { IValueWithRandom } from "@tsparticles/core";

/** The life delay options */
export interface ILifeDelay extends IValueWithRandom {
  /** Enables the life delay sync */
  sync: boolean;
}
