import type {
  InteractivityRuntimeContainer,
  InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import type { IRepulse } from "./Options/Interfaces/IRepulse.js";
import type { Repulse } from "./Options/Classes/Repulse.js";
import type { RepulseOptions } from "./Options/Classes/RepulseOptions.js";

export interface IRepulseMode {
  repulse: IRepulse;
}

export interface RepulseMode {
  repulse?: Repulse;
}

/**
 * Container repulse data
 */
export interface IContainerRepulse {
  /** Whether the user is clicking */
  clicking?: boolean;
  /** Number of repulsed particles */
  count?: number;
  /** Whether the repulse action has finished */
  finish?: boolean;
  /** Particles being repulsed */
  particles: InteractivityRuntimeParticle[];
}

export type RepulseContainer = InteractivityRuntimeContainer & {
  actualOptions: RepulseOptions;
  repulse?: IContainerRepulse;
  retina: {
    repulseModeDistance?: number;
  };
};
