import type {
  IPoissonOptions,
  PoissonContainer,
  PoissonOptions,
} from "./types.js";
import { Poisson } from "./Options/Classes/Poisson.js";
import type { PoissonDiscPluginInstance } from "./PoissonDiscPluginInstance.js";
import type { RecursivePartial } from "@tsparticles/core";

/**
 */
export class PoissonDiscPlugin {
  readonly id = "poisson";

  async getPlugin(
    container: PoissonContainer,
  ): Promise<PoissonDiscPluginInstance> {
    const { PoissonDiscPluginInstance } =
      await import("./PoissonDiscPluginInstance.js");

    return new PoissonDiscPluginInstance(container);
  }

  loadOptions(
    _container: unknown,
    options: PoissonOptions,
    source?: RecursivePartial<IPoissonOptions>,
  ): void {
    if (!this.needsPlugin(options) && !this.needsPlugin(source)) {
      return;
    }

    let poissonOptions = options.poisson;

    if (poissonOptions?.load === undefined) {
      options.poisson = poissonOptions = new Poisson();
    }

    poissonOptions.load(source?.poisson);
  }

  needsPlugin(options?: RecursivePartial<IPoissonOptions>): boolean {
    return options?.poisson?.enable ?? false;
  }
}
