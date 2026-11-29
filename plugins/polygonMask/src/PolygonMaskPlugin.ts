import type {
  IPolygonMaskOptions,
  PolygonMaskContainer,
  PolygonMaskContainerPlugin,
  PolygonMaskOptions,
  PolygonMaskPluginManager,
} from "./types.js";
import { PolygonMask } from "./Options/Classes/PolygonMask.js";
import { PolygonMaskType } from "./Enums/PolygonMaskType.js";
import type { RecursivePartial } from "@tsparticles/core";

/**
 */
export class PolygonMaskPlugin {
  readonly id = "polygon-mask";

  readonly #pluginManager;

  constructor(pluginManager: PolygonMaskPluginManager) {
    this.#pluginManager = pluginManager;
  }

  async getPlugin(
    container: PolygonMaskContainer,
  ): Promise<PolygonMaskContainerPlugin> {
    const { PolygonMaskInstance } = await import("./PolygonMaskInstance.js");

    return new PolygonMaskInstance(this.#pluginManager, container);
  }

  loadOptions(
    _container: unknown,
    options: PolygonMaskOptions,
    source?: RecursivePartial<IPolygonMaskOptions>,
  ): void {
    if (!this.needsPlugin(options) && !this.needsPlugin(source)) {
      return;
    }

    let polygonOptions = options.polygon;

    if (polygonOptions?.load === undefined) {
      options.polygon = polygonOptions = new PolygonMask(this.#pluginManager);
    }

    polygonOptions.load(source?.polygon);
  }

  needsPlugin(options?: RecursivePartial<IPolygonMaskOptions>): boolean {
    return (
      options?.polygon?.enable ??
      (options?.polygon?.type !== undefined &&
        options.polygon.type !== PolygonMaskType.none)
    );
  }
}
