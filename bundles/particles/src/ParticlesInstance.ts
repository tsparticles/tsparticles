import { type WorkerSceneHandle, isWorkerSceneHandle } from "@tsparticles/worker/host";
import type { Container } from "@tsparticles/engine";
import { deleteParticlesInstance } from "./utils.js";

/** Particles instance wrapper */
export class ParticlesInstance {
  readonly #container: Container | WorkerSceneHandle;
  #destroyed = false;
  readonly #id: string;

  /**
   * Creates a new ParticlesInstance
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
        deleteParticlesInstance(this.#id, this);
      });
    }

    this.#container.destroy();
    this.#destroyed = true;

    deleteParticlesInstance(this.#id, this);
  }

  /** @internal Checks whether another wrapper uses this container. */
  hasSameContainer(instance: ParticlesInstance): boolean {
    return this.#container === instance.#container;
  }

  /** Pause the particles animation */
  pause(): void | Promise<void> {
    if (isWorkerSceneHandle(this.#container)) {
      return this.#container.pause().then(() => undefined);
    }

    this.#container.pause();
  }

  /** Resume the particles animation */
  play(): void | Promise<void> {
    if (isWorkerSceneHandle(this.#container)) {
      return this.#container.play().then(() => undefined);
    }

    this.#container.play();
  }

  /** Stop the particles animation */
  stop(): void | Promise<void> {
    if (isWorkerSceneHandle(this.#container)) {
      return this.#container.stop().then(() => undefined);
    }

    this.#container.stop();
  }
}
