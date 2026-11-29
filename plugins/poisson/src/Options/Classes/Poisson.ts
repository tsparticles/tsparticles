import {
  type IOptionLoader,
  type RecursivePartial,
  isNull,
} from "@tsparticles/core";
import type { IPoisson } from "../Interfaces/IPoisson.js";

/**
 * [[include:Options/Plugins/Poisson.md]]
 */
export class Poisson implements IPoisson, IOptionLoader<IPoisson> {
  /** The poisson dimensions */
  dimensions = 2;
  /** Enables the poisson disc sampling */
  enable = false;
  /** The poisson radius */
  radius = 0;
  /** The poisson retries */
  retries = 30;
  /** The poisson steps */
  steps = 0;

  load(data?: RecursivePartial<IPoisson>): void {
    if (isNull(data)) {
      return;
    }

    if (data.enable !== undefined) {
      this.enable = data.enable;
    }

    if (data.dimensions !== undefined) {
      this.dimensions = data.dimensions;
    }

    if (data.radius !== undefined) {
      this.radius = data.radius;
    }

    if (data.retries !== undefined) {
      this.retries = data.retries;
    }
  }
}
