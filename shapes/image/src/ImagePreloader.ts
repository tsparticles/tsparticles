import type {
  IImageContainerPlugin,
  IImagePlugin,
  IPreloadOptions,
  ImageContainer,
  ImageEngine,
  PreloadOptions,
} from "./types.js";
import { Preload } from "./Options/Classes/Preload.js";
import type { RecursivePartial } from "@tsparticles/core";

export class ImagePreloaderPlugin implements IImagePlugin {
  readonly id = "image-preloader";

  readonly #engine;

  constructor(engine: ImageEngine) {
    this.#engine = engine;
  }

  async getPlugin(container: ImageContainer): Promise<IImageContainerPlugin> {
    const { ImagePreloaderInstance } =
      await import("./ImagePreloaderInstance.js");

    return new ImagePreloaderInstance(this.#engine, container);
  }

  loadOptions(
    _container: ImageContainer,
    options: PreloadOptions,
    source?: RecursivePartial<IPreloadOptions>,
  ): void {
    if (!source?.preload) {
      return;
    }

    options.preload ??= [];

    const preloadOptions = options.preload;

    for (const item of source.preload) {
      const existing = preloadOptions.find(
        (t) => t.name === item.name || t.src === item.src,
      );

      if (existing) {
        existing.load(item);
      } else {
        const preload = new Preload();

        preload.load(item);

        preloadOptions.push(preload);
      }
    }
  }

  needsPlugin(): boolean {
    return true;
  }
}
