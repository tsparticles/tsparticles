import type { EmitterContainer } from "./EmitterContainer.js";
import type { EmittersContainerPlugin } from "./types.js";
import type { EmittersInstancesManager } from "./EmittersInstancesManager.js";
import type { IDelta } from "@tsparticles/core";

/**
 */
export class EmittersPluginInstance implements EmittersContainerPlugin {
  readonly #container: EmitterContainer;
  readonly #instancesManager;

  constructor(
    instancesManager: EmittersInstancesManager,
    container: EmitterContainer,
  ) {
    this.#instancesManager = instancesManager;
    this.#container = container;

    this.#instancesManager.initContainer(container);
  }

  destroy(): void {
    this.#instancesManager.destroyContainer(this.#container);
  }

  draw(context: OffscreenCanvasRenderingContext2D, _delta: IDelta): void {
    for (const emitter of this.#instancesManager.getArray(this.#container)) {
      emitter.draw(context);
    }
  }

  async init(): Promise<void> {
    const emittersOptions = this.#container.actualOptions.emitters;

    if (Array.isArray(emittersOptions)) {
      for (const emitterOptions of emittersOptions) {
        await this.#instancesManager.addEmitter(
          this.#container,
          emitterOptions,
        );
      }
    } else {
      await this.#instancesManager.addEmitter(this.#container, emittersOptions);
    }
  }

  pause(): void {
    for (const emitter of this.#instancesManager.getArray(this.#container)) {
      emitter.pause();
    }
  }

  play(): void {
    for (const emitter of this.#instancesManager.getArray(this.#container)) {
      emitter.play();
    }
  }

  resize(): void {
    for (const emitter of this.#instancesManager.getArray(this.#container)) {
      emitter.resize();
    }
  }

  stop(): void {
    this.#instancesManager.clear(this.#container);
  }

  update(delta: IDelta): void {
    this.#instancesManager.getArray(this.#container).forEach((emitter) => {
      emitter.update(delta);
    });
  }
}
