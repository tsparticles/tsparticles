import type {
  ISoundsOptions,
  SoundsContainer,
  SoundsEngine,
  SoundsOptions,
} from "./types.js";
import { mouseDownEvent, touchStartEvent } from "./constants.js";
import type { RecursivePartial } from "@tsparticles/core";
import { Sounds } from "./Options/Classes/Sounds.js";
import type { SoundsPluginInstance } from "./SoundsPluginInstance.js";
import { unmuteWindow } from "./utils.js";

const generalFirstClickHandler = (): void => {
  removeEventListener(mouseDownEvent, generalFirstClickHandler);
  removeEventListener(touchStartEvent, generalFirstClickHandler);

  unmuteWindow();
};

/**
 */
export class SoundsPlugin {
  readonly id = "sounds";

  readonly #engine;

  constructor(engine: SoundsEngine) {
    this.#engine = engine;

    const listenerOptions = {
      capture: true,
      once: true,
    };

    addEventListener(mouseDownEvent, generalFirstClickHandler, listenerOptions);
    addEventListener(
      touchStartEvent,
      generalFirstClickHandler,
      listenerOptions,
    );
  }

  async getPlugin(container: SoundsContainer): Promise<SoundsPluginInstance> {
    const { SoundsPluginInstance } = await import("./SoundsPluginInstance.js");

    return new SoundsPluginInstance(container, this.#engine);
  }

  loadOptions(
    _container: SoundsContainer,
    options: SoundsOptions,
    source?: RecursivePartial<ISoundsOptions>,
  ): void {
    if (!this.needsPlugin(options) && !this.needsPlugin(source)) {
      return;
    }

    let soundsOptions = options.sounds;

    if (soundsOptions?.load === undefined) {
      options.sounds = soundsOptions = new Sounds();
    }

    soundsOptions.load(source?.sounds);
  }

  needsPlugin(options?: RecursivePartial<ISoundsOptions>): boolean {
    return options?.sounds?.enable ?? false;
  }
}
