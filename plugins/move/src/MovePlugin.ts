import type {
  IMoveContainerPlugin,
  IMovePlugin,
  MoveContainer,
  MovePluginManager,
} from "./Types.js";

export class MovePlugin implements IMovePlugin {
  id = "move";

  readonly #pluginManager;

  constructor(pluginManager: MovePluginManager) {
    this.#pluginManager = pluginManager;
  }

  async getPlugin(container: MoveContainer): Promise<IMoveContainerPlugin> {
    const { MovePluginInstance } = await import("./MovePluginInstance.js");

    return new MovePluginInstance(this.#pluginManager, container);
  }

  loadOptions(): void {
    // no op
  }

  needsPlugin(): boolean {
    return true;
  }
}
