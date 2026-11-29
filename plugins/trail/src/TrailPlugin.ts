import type { IColorProvider, RecursivePartial } from "@tsparticles/core";
import type { ITrailOptions, TrailContainer, TrailOptions } from "./types.js";
import { Trail } from "./Options/Classes/Trail.js";
import type { TrailPluginInstance } from "./TrailPluginInstance.js";

/**
 */
export class TrailPlugin {
  readonly id = "trail";

  readonly #colorProvider;

  constructor(colorProvider: IColorProvider) {
    this.#colorProvider = colorProvider;
  }

  async getPlugin(container: TrailContainer): Promise<TrailPluginInstance> {
    const { TrailPluginInstance } = await import("./TrailPluginInstance.js");

    return new TrailPluginInstance(this.#colorProvider, container);
  }

  loadOptions(
    _container: unknown,
    options: TrailOptions,
    source?: RecursivePartial<ITrailOptions>,
  ): void {
    if (!this.needsPlugin()) {
      return;
    }

    let trailOptions = options.trail;

    if (!trailOptions?.load) {
      options.trail = trailOptions = new Trail();
    }

    trailOptions.load(source?.trail);
  }

  needsPlugin(): boolean {
    return true;
  }
}
