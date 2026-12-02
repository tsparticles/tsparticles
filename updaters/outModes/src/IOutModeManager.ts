import type { IParticle, OutMode, OutModeDirection } from "./Types.js";
import type { IDelta } from "@tsparticles/core";

/** Out mode manager interface */
export interface IOutModeManager {
  /** Supported out modes */
  modes: (OutMode | keyof typeof OutMode)[];

  /** Updates the particle based on the out mode */
  update(
    particle: IParticle,
    direction: OutModeDirection,
    delta: IDelta,
    outMode: OutMode | keyof typeof OutMode,
  ): void;
}
