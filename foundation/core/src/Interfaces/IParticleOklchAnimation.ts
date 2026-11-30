import type { IParticleColorAnimation } from "./IParticleValueAnimation.js";

/** Per-particle h/c/l animation state for an OKLCH color. */
export interface IParticleOklchAnimation {
  a: number;
  c: IParticleColorAnimation;
  h: IParticleColorAnimation;
  l: IParticleColorAnimation;
}
