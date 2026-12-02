import type { DestroyType, IRangedAnimation } from "@tsparticles/core";

/** Opacity animation options */
export interface IOpacityAnimation extends IRangedAnimation {
  /**
   * The value to use for destroying the particle.
   */
  destroy: DestroyType | keyof typeof DestroyType;
}
