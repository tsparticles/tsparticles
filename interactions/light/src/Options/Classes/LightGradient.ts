import {
  type IOptionLoader,
  type IRangeColor,
  type RecursivePartial,
  isNull,
} from "@tsparticles/core";
import type { ILightGradient } from "../Interfaces/ILightGradient.js";
import { loadColorOption } from "../ColorOption.js";

/** Light gradient options class */
export class LightGradient
  implements ILightGradient, IOptionLoader<ILightGradient>
{
  /** The start color of the gradient */
  start: ILightGradient["start"] = { value: "#ffffff" };

  /** The stop color of the gradient */
  stop: ILightGradient["stop"] = { value: "#000000" };

  load(data?: RecursivePartial<ILightGradient>): void {
    if (isNull(data)) {
      return;
    }

    if (data.start !== undefined) {
      this.start = loadColorOption(this.start as IRangeColor, data.start);
    }

    if (data.stop !== undefined) {
      this.stop = loadColorOption(this.stop as IRangeColor, data.stop);
    }
  }
}
