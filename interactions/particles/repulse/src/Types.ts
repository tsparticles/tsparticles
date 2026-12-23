import type {
  IInteractivityParticlesOptions,
  InteractivityParticlesOptions,
  InteractivityRuntimeContainer,
  InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import type { IParticlesRepulse } from "./Options/Interfaces/IParticlesRepulse.js";
import type { ParticlesRepulse } from "./Options/Classes/ParticlesRepulse.js";
import type { Vector } from "@tsparticles/core";

export type RepulseParticlesOptions = InteractivityParticlesOptions & {
  repulse?: ParticlesRepulse;
};

export type IRepulseParticlesOptions = IInteractivityParticlesOptions & {
  repulse?: IParticlesRepulse;
};

export type RepulseContainer = InteractivityRuntimeContainer;

export type RepulseParticle = InteractivityRuntimeParticle & {
  destroyed: boolean;
  options: RepulseParticlesOptions;
  position: Vector;
  repulse?: {
    distance: number;
    factor: number;
    speed: number;
  };
  getPosition(): { x: number; y: number };
};
