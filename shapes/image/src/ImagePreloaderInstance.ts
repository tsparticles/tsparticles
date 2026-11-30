import type {
  IImageContainerPlugin,
  ImageContainer,
  ImageEngine,
} from "./types.js";

export class ImagePreloaderInstance implements IImageContainerPlugin {
  readonly #container;
  readonly #engine;

  constructor(engine: ImageEngine, container: ImageContainer) {
    this.#engine = engine;
    this.#container = container;
  }

  destroy(): void {
    this.#engine.images?.delete(this.#container);
  }
}
