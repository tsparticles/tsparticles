import {
  type IOptionLoader,
  type RecursivePartial,
  isNull,
  loadProperty,
} from "@tsparticles/core";
import type { IPolygonMaskDraw } from "../Interfaces/IPolygonMaskDraw.js";
import { PolygonMaskDrawStroke } from "./PolygonMaskDrawStroke.js";
import type { PolygonMaskPluginManager } from "../../types.js";

/** The polygon mask draw options */
export class PolygonMaskDraw
  implements IPolygonMaskDraw, IOptionLoader<IPolygonMaskDraw>
{
  /** Enables the polygon mask drawing */
  enable = false;
  /** The polygon mask draw stroke options */
  stroke;

  constructor(pluginManager: PolygonMaskPluginManager) {
    this.stroke = new PolygonMaskDrawStroke(pluginManager);
  }

  load(data?: RecursivePartial<IPolygonMaskDraw>): void {
    if (isNull(data)) {
      return;
    }

    loadProperty(this, "enable", data.enable);

    const stroke = data.stroke;

    this.stroke.load(stroke);
  }
}
