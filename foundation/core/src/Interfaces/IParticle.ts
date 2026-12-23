import type { IParticlesOptions } from "../Options/Interfaces/Particles/IParticlesOptions.js";

/** Particle view needed by extension-facing configuration callbacks. */
export interface IParticle {
  /** Fully loaded particle options. */
  options: IParticlesOptions;
}
