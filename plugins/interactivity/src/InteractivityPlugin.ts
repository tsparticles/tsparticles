import type {
  IInteractivityOptions,
  IInteractivityParticlesOptions,
  InteractivityContainer,
  InteractivityContainerPluginInstance,
  InteractivityOptions,
  InteractivityParticlesOptions,
  InteractivityPluginContract,
  InteractivityPluginManager,
} from "./types.js";
import { type RecursivePartial, deepExtend } from "@tsparticles/core";
import type { IInteractivity } from "./Options/Interfaces/IInteractivity.js";
import type { IParticleInteractorBase } from "./Interfaces/IParticleInteractorBase.js";
import { Interactivity } from "./Options/Classes/Interactivity.js";

/** Interactivity plugin class implementing IPlugin */
export class InteractivityPlugin implements InteractivityPluginContract {
  readonly id = "interactivity";

  readonly #pluginManager;

  constructor(pluginManager: InteractivityPluginManager) {
    this.#pluginManager = pluginManager;
  }

  async getPlugin(
    container: InteractivityContainer,
  ): Promise<InteractivityContainerPluginInstance> {
    const { InteractivityPluginInstance } =
      await import("./InteractivityPluginInstance.js");

    return new InteractivityPluginInstance(this.#pluginManager, container);
  }

  loadOptions(
    container: InteractivityContainer,
    options: InteractivityOptions,
    source?: RecursivePartial<IInteractivityOptions>,
  ): void {
    if (!this.needsPlugin()) {
      return;
    }

    let interactivityOptions = options.interactivity;

    if (!interactivityOptions?.load) {
      options.interactivity = interactivityOptions = new Interactivity(
        container,
      );
    }

    interactivityOptions.load(source?.interactivity);

    const interactors = container.interactionManager?.interactors;

    if (!interactors) {
      return;
    }

    for (const interactor of interactors) {
      if (interactor.loadOptions) {
        interactor.loadOptions(options, source);
      }
    }
  }

  loadParticlesOptions(
    container: InteractivityContainer,
    options: InteractivityParticlesOptions,
    source?: RecursivePartial<IInteractivityParticlesOptions>,
  ): void {
    if (source?.interactivity) {
      options.interactivity = deepExtend(
        {},
        source.interactivity,
      ) as RecursivePartial<IInteractivity>;
    }

    const interactors = container.interactionManager?.interactors as
      IParticleInteractorBase[] | undefined;

    if (!interactors) {
      return;
    }

    for (const interactor of interactors) {
      interactor.loadParticlesOptions?.(options, source);
    }
  }

  needsPlugin(): boolean {
    return true;
  }
}
