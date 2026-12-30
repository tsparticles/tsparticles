import { type WorkerSceneHandle, isWorkerSceneHandle } from "@tsparticles/worker/host";
import type { Container } from "@tsparticles/engine";
import { deleteFireworksInstance } from "./utils.js";

/** Fireworks instance wrapping a tsParticles container */
export class FireworksInstance {
  readonly #container: Container | WorkerSceneHandle;
  #destroyed = false;
  readonly #id: string;

  /**
   * Creates a new FireworksInstance
   * @param container - The container to handle
   * @param id - The instance id used as the cache key
   */
  constructor(container: Container | WorkerSceneHandle, id: string) {
    this.#container = container;
    this.#id = id;
  }

  /** Whether the underlying container has been destroyed */
  get destroyed(): boolean {
    return this.#destroyed || this.#container.destroyed;
  }

  /** Destroys the container and removes the instance from the internal cache */
  destroy(): void | Promise<void> {
    if (isWorkerSceneHandle(this.#container)) {
      return this.#container.destroy().then(() => {
        this.#destroyed = true;
        deleteFireworksInstance(this.#id, this);
      });
    }

    this.#container.destroy();
    this.#destroyed = true;

    deleteFireworksInstance(this.#id, this);
  }

  /** @internal Checks whether another wrapper uses this container. */
  hasSameContainer(instance: FireworksInstance): boolean {
    return this.#container === instance.#container;
  }

  /** Pauses the fireworks animation */
  pause(): void | Promise<void> {
    if (isWorkerSceneHandle(this.#container)) {
      return this.#container.pause().then(() => undefined);
    }

    this.#container.pause();
  }

  /** Resumes the fireworks animation */
  play(): void | Promise<void> {
    if (isWorkerSceneHandle(this.#container)) {
      return this.#container.play().then(() => undefined);
    }

    this.#container.play();
  }

  /** Stops the fireworks animation */
  stop(): void | Promise<void> {
    if (isWorkerSceneHandle(this.#container)) {
      return this.#container.stop().then(() => undefined);
    }

    this.#container.stop();
  }
}
