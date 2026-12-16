import type { RangeValue } from "@tsparticles/core";

/** Random numeric range shared with the engine's option contract. */
export interface IValueWithRandom {
  value: RangeValue;
}

/** Particles repulse options */
export interface IParticlesRepulse extends IValueWithRandom {
  /** Repulse distance */
  distance: RangeValue;
  /** Repulse duration */
  duration: RangeValue;
  /** Enables particle repulse */
  enabled: boolean;
  /** Repulse factor */
  factor: RangeValue;
  /** Repulse speed */
  speed: RangeValue;
}
