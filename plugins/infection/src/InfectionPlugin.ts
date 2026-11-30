import type {
  IInfectionOptions,
  InfectableContainer,
  InfectionContainerPlugin,
  InfectionOptions,
} from "./Types.js";
import { Infection } from "./Options/Classes/Infection.js";
import type { InteractivityContainer } from "@tsparticles/plugin-interactivity";
import type { RecursivePartial } from "@tsparticles/core";

/**
 */
export class InfectionPlugin {
  readonly id = "infection";

  async getPlugin(
    container: InteractivityContainer,
  ): Promise<InfectionContainerPlugin> {
    const { InfectionPluginInstance } =
      await import("./InfectionPluginInstance.js");

    return new InfectionPluginInstance(container as InfectableContainer);
  }

  loadOptions(
    _container: InteractivityContainer,
    options: InfectionOptions,
    source?: RecursivePartial<IInfectionOptions>,
  ): void {
    if (!this.needsPlugin(options) && !this.needsPlugin(source)) {
      return;
    }

    let infectionOptions = options.infection;

    if (infectionOptions?.load === undefined) {
      options.infection = infectionOptions = new Infection();
    }

    infectionOptions.load(source?.infection);
  }

  needsPlugin(options?: RecursivePartial<IInfectionOptions>): boolean {
    return options?.infection?.enable ?? false;
  }
}
