import type { InteractivityOptions } from "@tsparticles/plugin-interactivity";
import type { InteractivityParticleOptions } from "./InteractivityParticleOptions.js";

/** Interactivity particle options data type */
export type InteractivityParticleOptionsData = InteractivityOptions & {
  interactivity?: {
    modes: {
      particle?: InteractivityParticleOptions;
    };
  };
};
