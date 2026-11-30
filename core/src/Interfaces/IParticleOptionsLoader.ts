import type { IParticlesOptions } from "../Options/Interfaces/Particles/IParticlesOptions.js";

/** Engine capability for creating particle options with plugin/updater hooks. */
export interface IParticleOptionsLoader<TResult = IParticlesOptions> {
  /** Creates particle options for a concrete engine container. */
  loadParticlesOptions(
    container: unknown,
    ...sourceOptions: unknown[]
  ): TResult;
}
