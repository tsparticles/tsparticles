import type {
  IInteractivityParticlesOptions,
  InteractivityParticlesOptions,
  InteractivityRuntimeContainer,
  InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import type { Attract } from "./Options/Classes/Attract.js";
import type { IAttract } from "./Options/Interfaces/IAttract.js";
import type { ICoordinates } from "@tsparticles/core";

export type IParticlesAttractOptions = IInteractivityParticlesOptions & {
  attract?: IAttract;
};

export type ParticlesAttractOptions = InteractivityParticlesOptions & {
  attract?: Attract;
};

export type AttractContainer = InteractivityRuntimeContainer;

export type AttractParticle = InteractivityRuntimeParticle & {
  attractDistance?: number;
  container: AttractContainer;
  destroyed: boolean;
  options: ParticlesAttractOptions;
  size: { value: number };
  spawning: boolean;
  velocity: { x: number; y: number };
  getPosition(): ICoordinates;
};
