import type {
  IInteractivityParticlesOptions,
  InteractivityOptions,
  InteractivityRuntimeContainer,
} from "@tsparticles/plugin-interactivity";
import type { IPush } from "./Options/Interfaces/IPush.js";
import type { Push } from "./Options/Classes/Push.js";

export interface IPushMode {
  push: IPush;
}

export interface PushMode {
  push?: Push;
}

export type PushContainer = InteractivityRuntimeContainer & {
  actualOptions: PushOptions;
};

export type PushOptions = InteractivityOptions & {
  interactivity?: {
    modes: PushMode;
  };
  particles: {
    groups: Record<string, IInteractivityParticlesOptions>;
  };
};
