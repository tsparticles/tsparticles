import {
  type IOptionLoader,
  type RecursivePartial,
  isNull,
} from "@tsparticles/core";
import type { IDrag } from "../Interfaces/IDrag.js";

const defaultMomentumFactor = 0.03,
  defaultPreserveMomentum = false;

/** Options class for the drag interaction mode */
export class Drag implements IDrag, IOptionLoader<IDrag> {
  /** Momentum factor applied on drag release */
  momentumFactor = defaultMomentumFactor;
  /** Whether to preserve drag momentum on release */
  preserveMomentum = defaultPreserveMomentum;

  load(data?: RecursivePartial<IDrag>): void {
    if (isNull(data)) {
      return;
    }

    if (data.momentumFactor !== undefined) {
      this.momentumFactor = data.momentumFactor;
    }

    if (data.preserveMomentum !== undefined) {
      this.preserveMomentum = data.preserveMomentum;
    }
  }
}
