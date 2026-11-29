import type { IInteractivityParticleOptions } from "./Options/Interfaces/IInteractivityParticleOptions.js";
import type { InteractivityParticleOptions } from "./Options/Classes/InteractivityParticleOptions.js";
import type { InteractivityParticleOptionsData } from "./Options/Classes/InteractivityParticleOptionsData.js";
import type { InteractivityRuntimeContainer } from "@tsparticles/plugin-interactivity";

/** Particle mode interface */
export interface IParticleMode {
  particle: IInteractivityParticleOptions;
}

/** Particle mode options */
export interface ParticleMode {
  particle?: InteractivityParticleOptions;
}

/** Interactivity particle container */
export type InteractivityParticleContainer = InteractivityRuntimeContainer & {
  actualOptions: InteractivityParticleOptionsData;
};
