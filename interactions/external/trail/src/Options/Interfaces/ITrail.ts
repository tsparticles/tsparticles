import type { IInteractivityParticlesOptions } from "@tsparticles/plugin-interactivity";
import type { ITrailColorCoords } from "./ITrailColorCoords.js";
import type { RecursivePartial } from "@tsparticles/core";

/** Trail mode options */
export interface ITrail {
  /** Optional configuration to map mouse coordinates to particle colors */
  colorCoords?: ITrailColorCoords;
  /** Trail emission delay in seconds */
  delay: number;
  /** Trail particles options */
  particles?: RecursivePartial<IInteractivityParticlesOptions>;
  /** Whether to pause trail when mouse stops moving */
  pauseOnStop: boolean;
  /** Number of particles to emit per trail step */
  quantity: number;
}
