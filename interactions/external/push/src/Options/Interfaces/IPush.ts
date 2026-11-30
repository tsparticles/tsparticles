import type {
  RangeValue,
  RecursivePartial,
  SingleOrMultiple,
} from "@tsparticles/core";
import type { IInteractivityParticlesOptions } from "@tsparticles/plugin-interactivity";

/** Push mode options */
export interface IPush {
  /** Whether to use the default groups */
  default: boolean;
  /** Groups to push particles from */
  groups: string[];
  /** Particles options for pushed particles */
  particles?: SingleOrMultiple<
    RecursivePartial<IInteractivityParticlesOptions>
  >;
  /** Number of particles to push */
  quantity: RangeValue;
}
