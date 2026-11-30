import type {
  AbsorberOptions,
  IAbsorberOptions,
  IAbsorbersContainerPlugin,
  IAbsorbersPlugin,
} from "./types.js";
import {
  type RecursivePartial,
  executeOnSingleOrMultiple,
} from "@tsparticles/core";
import { Absorber } from "./Options/Classes/Absorber.js";
import type { AbsorberContainer } from "./AbsorberContainer.js";
import type { AbsorbersInstancesManager } from "./AbsorbersInstancesManager.js";

/** Absorbers plugin entrypoint and option loader. */
export class AbsorbersPlugin implements IAbsorbersPlugin {
  readonly id = "absorbers";

  readonly #instancesManager;

  constructor(instancesManager: AbsorbersInstancesManager) {
    this.#instancesManager = instancesManager;
  }

  async getPlugin(
    container: AbsorberContainer,
  ): Promise<IAbsorbersContainerPlugin> {
    const { AbsorbersPluginInstance } =
      await import("./AbsorbersPluginInstance.js");

    return new AbsorbersPluginInstance(container, this.#instancesManager);
  }

  loadOptions(
    _container: AbsorberContainer,
    options: AbsorberOptions,
    source?: RecursivePartial<IAbsorberOptions>,
  ): void {
    if (!this.needsPlugin(options) && !this.needsPlugin(source)) {
      return;
    }

    if (source?.absorbers) {
      options.absorbers = executeOnSingleOrMultiple(
        source.absorbers,
        (absorber) => {
          const tmp = new Absorber();

          tmp.load(absorber);

          return tmp;
        },
      );
    }
  }

  needsPlugin(
    options?: RecursivePartial<IAbsorberOptions | AbsorberOptions>,
  ): boolean {
    const absorbers = options?.absorbers;

    return Array.isArray(absorbers) ? !!absorbers.length : !!absorbers;
  }
}
