import {
  type IOptionLoader,
  type IRangeColor,
  type RecursivePartial,
  isNull,
  loadProperty,
} from "@tsparticles/core";
import type { ILightShadow } from "../Interfaces/ILightShadow.js";
import { loadColorOption } from "../ColorOption.js";

/** Light shadow options class */
export class LightShadow implements ILightShadow, IOptionLoader<ILightShadow> {
  /** The shadow color */
  color: ILightShadow["color"] = { value: "#000000" };

  /** The shadow length */
  length = 2000;

  load(data?: RecursivePartial<ILightShadow>): void {
    if (isNull(data)) {
      return;
    }

    if (data.color !== undefined) {
      this.color = loadColorOption(this.color as IRangeColor, data.color);
    }

    loadProperty(this, "length", data.length);
  }
}
