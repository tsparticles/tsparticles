import {
  type IOptionLoader,
  OptionsColor,
  type RecursivePartial,
  isNull,
  isString,
  loadProperty,
  rangeColorToOklch,
} from "@tsparticles/core";
import type { IPolygonMaskDrawStroke } from "../Interfaces/IPolygonMaskDrawStroke.js";
import type { PolygonMaskPluginManager } from "../../types.js";

/** The polygon mask draw stroke options */
export class PolygonMaskDrawStroke
  implements IPolygonMaskDrawStroke, IOptionLoader<IPolygonMaskDrawStroke>
{
  /** The polygon mask draw stroke color */
  color = new OptionsColor();
  /** The polygon mask draw stroke opacity */
  opacity = 1;
  /** The polygon mask draw stroke width */
  width = 0.5;

  /** The plugin manager */
  readonly #pluginManager;

  constructor(pluginManager: PolygonMaskPluginManager) {
    this.#pluginManager = pluginManager;
  }

  load(data?: RecursivePartial<IPolygonMaskDrawStroke>): void {
    if (isNull(data)) {
      return;
    }

    this.color = OptionsColor.create(this.color, data.color);

    if (isString(this.color.value)) {
      this.opacity =
        rangeColorToOklch(this.#pluginManager, this.color.value)?.a ??
        this.opacity;
    }

    loadProperty(this, "opacity", data.opacity);
    loadProperty(this, "width", data.width);
  }
}
