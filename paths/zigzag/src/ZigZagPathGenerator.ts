import {
  type IDelta,
  type IPathGeneratorContainer,
  type RangeValue,
  Vector,
  deepExtend,
  getRangeValue,
  half,
} from "@tsparticles/core";
import type {
  IMovePathGenerator,
  MoveParticle,
} from "@tsparticles/plugin-move";

const angularFrequencyFactor = 0.5,
  halfPI = Math.PI * half;

/**
 * Zigzag path particle extension type
 */
export interface ZigZagParticle extends MoveParticle {
  /** Zigzag data for this particle */
  zigzag?: ZigZagData;
}

/**
 * Zigzag path data for a particle
 */
export interface ZigZagData {
  /** Animation counter */
  counter: number;
  /** Height of the wave */
  waveHeight: number;
  /** Length of the wave */
  waveLength: number;
}

/**
 * Zigzag path generator options
 */
export interface IZigZagOptions {
  /** Wave height range */
  waveHeight: RangeValue;
  /** Wave length range */
  waveLength: RangeValue;
}

const defaultOptions: IZigZagOptions = {
  waveHeight: { min: 0, max: 3 },
  waveLength: { min: 0, max: 5 },
};

/** Zigzag path generator plugin */
export class ZigZagPathGenerator implements IMovePathGenerator {
  /** Zigzag path options */
  readonly options;

  /** The particles container */
  readonly #container;
  /** The result vector */
  readonly #res: Vector;

  /**
   * ZigZagPathGenerator constructor
   * @param container - The container to handle
   */
  constructor(container: IPathGeneratorContainer) {
    this.#container = container;
    this.#res = Vector.origin;
    this.options = deepExtend({}, defaultOptions) as IZigZagOptions;
  }

  /**
   * Generates the next movement vector with zigzag oscillation
   * @param particle - The particle to process
   * @param delta - The delta time
   * @returns The result
   */
  generate(particle: ZigZagParticle, delta: IDelta): Vector {
    const options = this.options;

    particle.zigzag ??= {
      counter: this.#container.engine.getRandom(),
      waveHeight: getRangeValue(
        options.waveHeight,
        this.#container.engine.getRandomFn(),
      ),
      waveLength: getRangeValue(
        options.waveLength,
        this.#container.engine.getRandomFn(),
      ),
    };

    const angularFrequency =
      (angularFrequencyFactor / particle.zigzag.waveLength) * delta.factor;

    particle.zigzag.counter += angularFrequency;

    const zigzagAngle =
      particle.zigzag.waveHeight * Math.sin(particle.zigzag.counter);

    particle.position.x +=
      zigzagAngle * Math.cos(particle.velocity.angle + halfPI);
    particle.position.y +=
      zigzagAngle * Math.sin(particle.velocity.angle + halfPI);

    this.#res.x = 0;
    this.#res.y = 0;

    return this.#res;
  }

  /** Initializes the path generator options */
  init(): void {
    const sourceOptions =
      this.#container.actualOptions.particles.move.path.options;

    this.options.waveLength =
      (sourceOptions["waveLength"] as RangeValue | undefined) ??
      this.options.waveLength;
    this.options.waveHeight =
      (sourceOptions["waveHeight"] as RangeValue | undefined) ??
      this.options.waveHeight;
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
