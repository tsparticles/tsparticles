import type { IShapeDrawData as ICoreShapeDrawData } from "@tsparticles/core";
import type { Particle } from "../Particles/Particle.js";

/** Engine shape draw data preserves the concrete particle type. */
export interface IShapeDrawData<
  TParticle extends Particle = Particle,
> extends ICoreShapeDrawData<TParticle> {}
