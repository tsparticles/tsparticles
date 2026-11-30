import type {
  IManualParticlesOptions,
  ManualParticlesContainer,
  ManualParticlesOptions,
} from "./types.js";
import { ManualParticle } from "./Options/Classes/ManualParticle.js";
import type { ManualParticlesPluginInstance } from "./ManualParticlesPluginInstance.js";
import type { RecursivePartial } from "@tsparticles/core";

/**
 */
export class ManualParticlesPlugin {
  readonly id = "manual-particles";

  async getPlugin(
    container: ManualParticlesContainer,
  ): Promise<ManualParticlesPluginInstance> {
    const { ManualParticlesPluginInstance } =
      await import("./ManualParticlesPluginInstance.js");

    return new ManualParticlesPluginInstance(container);
  }

  loadOptions(
    _container: unknown,
    options: ManualParticlesOptions,
    source?: RecursivePartial<IManualParticlesOptions>,
  ): void {
    if (!this.needsPlugin(options) && !this.needsPlugin(source)) {
      return;
    }

    options.manualParticles ??= [];

    if (source?.manualParticles) {
      options.manualParticles = source.manualParticles.map((t) => {
        const tmp = new ManualParticle();

        tmp.load(t);

        return tmp;
      });
    }
  }

  needsPlugin(options?: RecursivePartial<IManualParticlesOptions>): boolean {
    return !!options?.manualParticles?.length;
  }
}
