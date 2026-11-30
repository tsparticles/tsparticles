import type {
  EmitterOptions,
  EmittersContainerPlugin,
  IEmitterOptions,
} from "./types.js";
import {
  type RecursivePartial,
  executeOnSingleOrMultiple,
} from "@tsparticles/core";
import { Emitter } from "./Options/Classes/Emitter.js";
import type { EmitterContainer } from "./EmitterContainer.js";
import type { EmittersInstancesManager } from "./EmittersInstancesManager.js";

/**
 */
export class EmittersPlugin {
  readonly id = "emitters";

  readonly #instancesManager;

  constructor(instancesManager: EmittersInstancesManager) {
    this.#instancesManager = instancesManager;
  }

  async getPlugin(
    container: EmitterContainer,
  ): Promise<EmittersContainerPlugin> {
    const { EmittersPluginInstance } =
      await import("./EmittersPluginInstance.js");

    return new EmittersPluginInstance(this.#instancesManager, container);
  }

  loadOptions(
    _container: EmitterContainer,
    options: EmitterOptions,
    source?: RecursivePartial<IEmitterOptions>,
  ): void {
    if (!this.needsPlugin(options) && !this.needsPlugin(source)) {
      return;
    }

    if (source?.emitters) {
      options.emitters = executeOnSingleOrMultiple(
        source.emitters,
        (emitter) => {
          const tmp = new Emitter();

          tmp.load(emitter);

          return tmp;
        },
      );
    }
  }

  needsPlugin(options?: RecursivePartial<IEmitterOptions>): boolean {
    if (!options) {
      return false;
    }

    const emitters = options.emitters;

    return (
      (Array.isArray(emitters) && !!emitters.length) || emitters !== undefined
    );
  }
}
