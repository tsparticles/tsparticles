import type { IZoomOptions, ZoomContainer, ZoomOptions } from "./types.js";
import type { RecursivePartial } from "@tsparticles/core";
import { Zoom } from "./Options/Classes/Zoom.js";
import type { ZoomPluginInstance } from "./ZoomPluginInstance.js";

/**
 */
export class ZoomPlugin {
  readonly id = "zoom";

  async getPlugin(container: ZoomContainer): Promise<ZoomPluginInstance> {
    const { ZoomPluginInstance } = await import("./ZoomPluginInstance.js");

    return new ZoomPluginInstance(container);
  }

  loadOptions(
    _container: ZoomContainer,
    options: ZoomOptions,
    source?: RecursivePartial<IZoomOptions>,
  ): void {
    if (!this.needsPlugin()) {
      return;
    }

    let zoomOptions = options.zoom;

    if (!zoomOptions) {
      zoomOptions = new Zoom();

      options.zoom = zoomOptions;
    }

    zoomOptions.load(source?.zoom);
  }

  needsPlugin(): boolean {
    return true;
  }
}
