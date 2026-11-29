import type { IOklcha, OptionsColor } from "@tsparticles/core";
import type {
  InteractivityRuntimeContainer,
  InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import type { Grab } from "./Options/Classes/Grab.js";
import type { GrabOptions } from "./Options/Classes/GrabOptions.js";
import type { IGrab } from "./Options/Interfaces/IGrab.js";

/** Grab mode interface */
export interface IGrabMode {
  grab: IGrab;
}

/** Grab mode options */
export interface GrabMode {
  grab?: Grab;
}

/** Grab container interface */
export type GrabContainer = InteractivityRuntimeContainer & {
  actualOptions: GrabOptions;
  particles: {
    grabLineColor?: IOklcha | string;
  };
  retina: {
    grabModeDistance?: number;
  };
};

/** Grab link particle */
export type LinkParticle = InteractivityRuntimeParticle & {
  options: {
    links?: {
      color?: OptionsColor;
    };
  };
  retina: {
    linksWidth?: number;
  };
};
