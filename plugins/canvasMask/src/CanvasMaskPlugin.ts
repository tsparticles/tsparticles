import type {
  CanvasMaskContainer,
  CanvasMaskOptions,
  ICanvasMaskOptions,
} from "./types.js";
import { CanvasMask } from "./Options/Classes/CanvasMask.js";
import type { CanvasMaskPluginInstance } from "./CanvasMaskPluginInstance.js";
import type { RecursivePartial } from "@tsparticles/core";

/**
 */
export class CanvasMaskPlugin {
  readonly id = "canvas-mask";

  async getPlugin(
    container: CanvasMaskContainer,
  ): Promise<CanvasMaskPluginInstance> {
    const { CanvasMaskPluginInstance } =
      await import("./CanvasMaskPluginInstance.js");

    return new CanvasMaskPluginInstance(container);
  }

  loadOptions(
    _container: unknown,
    options: CanvasMaskOptions,
    source?: RecursivePartial<ICanvasMaskOptions>,
  ): void {
    if (!this.needsPlugin(options) && !this.needsPlugin(source)) {
      return;
    }

    let canvasMaskOptions = options.canvasMask;

    if (canvasMaskOptions?.load === undefined) {
      options.canvasMask = canvasMaskOptions = new CanvasMask();
    }

    canvasMaskOptions.load(source?.canvasMask);
  }

  needsPlugin(options?: RecursivePartial<ICanvasMaskOptions>): boolean {
    return options?.canvasMask?.enable ?? false;
  }
}
