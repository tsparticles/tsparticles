import type { IDelta, Vector } from "@tsparticles/core";
import type { MoveParticle } from "./Types.js";

/** Move path generator interface */
export interface IMovePathGenerator {
  /** Releases container-scoped resources */
  destroy?: () => void;
  /** Generates a path vector for the given particle */
  generate: (particle: MoveParticle, delta: IDelta) => Vector;

  /** Initializes the path generator */
  init: () => void;

  /** Resets the path generator state for the given particle */
  reset: (particle: MoveParticle) => void;

  /** Updates the path generator state */
  update: () => void;
}
