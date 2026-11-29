import {
  type IOptionLoader,
  type RecursivePartial,
  isNull,
} from "@tsparticles/core";
import type { ISlow } from "../Interfaces/ISlow.js";

/** Slow mode options class */
export class Slow implements ISlow, IOptionLoader<ISlow> {
  /** Slow factor multiplier */
  factor = 3;
  /** Slow radius in pixels */
  radius = 200;

  load(data?: RecursivePartial<ISlow>): void {
    if (isNull(data)) {
      return;
    }

    if (data.factor !== undefined) {
      this.factor = data.factor;
    }

    if (data.radius !== undefined) {
      this.radius = data.radius;
    }
  }
}
