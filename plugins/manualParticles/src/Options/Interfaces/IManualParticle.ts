import type { ICoordinatesWithMode } from "@tsparticles/core";

/**
 * Manual particles options
 * [[include:Options/ManualParticles.md]]
 */
export interface IManualParticle {
  /**
   * Particle options, this properties will override the general particles configuration
   */
  options?: object;

  /**
   * Particle position in canvas size percent, if undefined a random position will be used
   */
  position?: ICoordinatesWithMode;
}
