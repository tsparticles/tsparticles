import type {
  ICoordinates,
  IDelta,
  RecursivePartial,
  SingleOrMultiple,
} from "@tsparticles/core";
import type {
  IInteractivityOptions,
  InteractivityOptions,
} from "@tsparticles/plugin-interactivity";
import type { Absorber } from "./Options/Classes/Absorber.js";
import type { AbsorberContainer } from "./AbsorberContainer.js";
import type { IAbsorber } from "./Options/Interfaces/IAbsorber.js";
import type { OrbitingParticle } from "./AbsorberInstance.js";

/** Absorber mode options */
export interface AbsorberModeOptions {
  /** The absorbers array */
  absorbers?: Absorber[];
}

/** Absorber mode options interface */
export interface IAbsorberModeOptions {
  /** The absorbers, single or multiple */
  absorbers?: SingleOrMultiple<IAbsorber>;
}

/** Absorber options */
export type AbsorberOptions = InteractivityOptions & {
  /** The absorbers */
  absorbers: SingleOrMultiple<Absorber>;
  /** Interactivity modes */
  interactivity: {
    modes: AbsorberModeOptions;
  };
};

/** Absorber options interface */
export type IAbsorberOptions = IInteractivityOptions & {
  /** The absorbers */
  absorbers: SingleOrMultiple<IAbsorber>;
  /** Interactivity modes */
  interactivity: {
    modes: IAbsorberModeOptions;
  };
};

/** Structural lifecycle hooks consumed by the engine for one absorber container. */
export interface IAbsorbersContainerPlugin {
  destroy(): void;
  draw(context: OffscreenCanvasRenderingContext2D): void;
  init(): Promise<void>;
  particleUpdate(particle: OrbitingParticle, delta: IDelta): void;
  resize(): void;
  stop(): void;
  update(delta: IDelta): void;
}

/** Structural plugin hooks consumed by the engine's plugin registry. */
export interface IAbsorbersPlugin {
  readonly id: string;
  getPlugin(container: AbsorberContainer): Promise<IAbsorbersContainerPlugin>;
  loadOptions(
    container: AbsorberContainer,
    options: AbsorberOptions,
    source?: RecursivePartial<IAbsorberOptions>,
  ): void;
  needsPlugin(
    options?: RecursivePartial<IAbsorberOptions | AbsorberOptions>,
  ): boolean;
}

/** Position payload accepted by the public container absorber helpers. */
export type AbsorberPosition = ICoordinates;
