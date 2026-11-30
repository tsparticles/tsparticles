import type { ICoordinates, IOptionsColor } from "@tsparticles/core";
import type {
  IInteractivityOptions,
  InteractivityContainer,
  InteractivityOptions,
  InteractivityParticle,
} from "@tsparticles/plugin-interactivity";
import type { IInfection } from "./Options/Interfaces/IInfection.js";
import type { Infection } from "./Options/Classes/Infection.js";

interface IInfecter {
  startInfection(particle: InfectableParticle, stage: number): void;
  updateInfection(particle: InfectableParticle, delta: number): void;
  updateInfectionStage(particle: InfectableParticle, stage: number): void;
}

export interface IParticleInfection {
  /** The infection delay for this particle */
  delay?: number;
  /** The delay stage */
  delayStage?: number;
  /** The current infection stage */
  stage?: number;
  /** The time since infection started */
  time?: number;
}

/** Container with infection capabilities */
export type InfectableContainer = InteractivityContainer & {
  /** The actual infection options */
  actualOptions: InfectionOptions;
  /** The engine's random providers used by infection selection and propagation. */
  engine: {
    getRandom(): number;
    getRandomFn(): () => number;
  };
  infecter?: IInfecter;
  particles: InteractivityContainer["particles"] & {
    filter(
      predicate: (particle: InfectableParticle) => boolean,
    ): InfectableParticle[];
  };
};

/** Infection plugin options interface */
export type IInfectionOptions = IInteractivityOptions & {
  /** The infection options */
  infection: IInfection;
};

/** Infection plugin options class */
export type InfectionOptions = InteractivityOptions & {
  /** The infection options */
  infection?: Infection;
};

/** Particle with infection data */
export type InfectableParticle = InteractivityParticle & {
  destroyed: boolean;
  infection?: IParticleInfection;
  spawning: boolean;
  getPosition(): ICoordinates;
  getRadius(): number;
};

/** Container plugin hooks implemented by the infection plugin. */
export interface InfectionContainerPlugin {
  particleCreated(particle: InfectableParticle): void;
  particleFillColor(
    particle: InfectableParticle,
  ): string | IOptionsColor | undefined;
  particlesSetup(): void;
  particleStrokeColor(
    particle: InfectableParticle,
  ): string | IOptionsColor | undefined;
}
