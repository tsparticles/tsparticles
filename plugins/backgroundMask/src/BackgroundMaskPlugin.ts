import type {
  BackgroundMaskContainer,
  BackgroundMaskOptions,
  IBackgroundMaskOptions,
} from "./types.js";
import type { IColorProvider, RecursivePartial } from "@tsparticles/core";
import { BackgroundMask } from "./Options/Classes/BackgroundMask.js";
import type { BackgroundMaskPluginInstance } from "./BackgroundMaskPluginInstance.js";

/**
 */
export class BackgroundMaskPlugin {
  readonly id = "background-mask";

  readonly #colorProvider: IColorProvider;

  constructor(colorProvider: IColorProvider) {
    this.#colorProvider = colorProvider;
  }

  async getPlugin(
    container: BackgroundMaskContainer,
  ): Promise<BackgroundMaskPluginInstance> {
    const { BackgroundMaskPluginInstance } =
      await import("./BackgroundMaskPluginInstance.js");

    return new BackgroundMaskPluginInstance(this.#colorProvider, container);
  }

  loadOptions(
    _container: unknown,
    options: BackgroundMaskOptions,
    source?: RecursivePartial<IBackgroundMaskOptions>,
  ): void {
    if (!this.needsPlugin(options) && !this.needsPlugin(source)) {
      return;
    }

    let backgroundMaskOptions = options.backgroundMask;

    if (!backgroundMaskOptions?.load) {
      options.backgroundMask = backgroundMaskOptions = new BackgroundMask();
    }

    backgroundMaskOptions.load(source?.backgroundMask);
  }

  needsPlugin(options?: RecursivePartial<IBackgroundMaskOptions>): boolean {
    return !!options?.backgroundMask?.enable;
  }
}
