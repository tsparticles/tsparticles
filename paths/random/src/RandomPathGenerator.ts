import { Vector, getRangeValue } from "@tsparticles/core";
import type { IMovePathGenerator } from "@tsparticles/plugin-move";

const minRandom = -1,
  maxRandom = 1;

/** Random path generator plugin */
export class RandomPathGenerator implements IMovePathGenerator {
  /** The result vector */
  readonly #res: Vector;

  /** RandomPathGenerator constructor */
  constructor() {
    this.#res = Vector.origin;
  }

  /**
   * Generates a random movement vector
   * @returns The result
   */
  generate(particle: Parameters<IMovePathGenerator["generate"]>[0]): Vector {
    const random = particle.container.engine.getRandomFn();

    this.#res.x = getRangeValue({ min: minRandom, max: maxRandom }, random);
    this.#res.y = getRangeValue({ min: minRandom, max: maxRandom }, random);

    return this.#res;
  }

  /** Initializes the path generator (no-op) */
  init(): void {
    // do nothing
  }

  /** Resets the path generator (no-op) */
  reset(): void {
    // do nothing
  }

  /** Updates the path generator (no-op) */
  update(): void {
    // do nothing
  }
}
