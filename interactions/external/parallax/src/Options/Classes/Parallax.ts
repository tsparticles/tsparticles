import {
  type IOptionLoader,
  type RecursivePartial,
  isNull,
} from "@tsparticles/core";
import type { IParallax } from "../Interfaces/IParallax.js";

/** Parallax effect options */
export class Parallax implements IParallax, IOptionLoader<IParallax> {
  /** The parallax force */
  force = 2;
  /** The parallax smoothing factor */
  smooth = 10;

  load(data?: RecursivePartial<IParallax>): void {
    if (isNull(data)) {
      return;
    }

    if (data.force !== undefined) {
      this.force = data.force;
    }

    if (data.smooth !== undefined) {
      this.smooth = data.smooth;
    }
  }
}
