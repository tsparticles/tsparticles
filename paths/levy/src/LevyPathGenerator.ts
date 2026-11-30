/* eslint-disable @typescript-eslint/no-magic-numbers */
import { type IPathGeneratorContainer, Vector } from "@tsparticles/core";
import type { ILevyPathOptions } from "./ILevyPathOptions.js";
import type { IMovePathGenerator } from "@tsparticles/plugin-move";
import type { LevyPathParticle } from "./LevyPathParticle.js";

const defaultScale = 1,
  defaultLevyAlpha = 1.5;

/** Lévy flight path generator plugin */
export class LevyPathGenerator implements IMovePathGenerator {
  /** Levy path options */
  readonly options: ILevyPathOptions;
  /** The particles container */
  readonly #container: IPathGeneratorContainer;
  /** The result vector */
  readonly #res: Vector;

  /**
   * LevyPathGenerator constructor
   * @param container - The container to handle
   */
  constructor(container: IPathGeneratorContainer) {
    this.#container = container;
    this.#res = Vector.origin;

    this.options = {
      alpha: defaultLevyAlpha,
      scale: defaultScale,
      maxStep: 10,
    };
  }

  /**
   * Generates the next movement vector using Lévy flight
   * @param p - The particle
   * @returns The result
   */
  generate(p: LevyPathParticle): Vector {
    p.levy ??= {
      angle: this.#container.engine.getRandom() * Math.PI * 2,
      baseSpeed: p.velocity.length,
    };

    const opts = this.options,
      l = p.levy;

    // Direction: uniform
    l.angle += (this.#container.engine.getRandom() - 0.5) * 0.2;

    // Lévy step length
    const u = Math.max(this.#container.engine.getRandom(), 1e-6),
      scale = opts.scale ?? defaultScale,
      levyAlpha = opts.alpha ?? defaultLevyAlpha;
    let step = scale / Math.pow(u, 1 / levyAlpha);

    if (opts.maxStep !== undefined) {
      step = Math.min(step, opts.maxStep);
    }

    const speed = l.baseSpeed * step;

    p.velocity.x = 0;
    p.velocity.y = 0;

    this.#res.length = speed;
    this.#res.angle = l.angle;

    return this.#res;
  }

  /** Initializes the path generator options */
  init(): void {
    const source = this.#container.actualOptions.particles.move.path.options;

    this.options.alpha =
      (source["alpha"] as number | undefined) ?? this.options.alpha;
    this.options.scale =
      (source["scale"] as number | undefined) ?? this.options.scale;
    this.options.maxStep =
      (source["maxStep"] as number | undefined) ?? this.options.maxStep;
  }

  /**
   * Resets the particle Lévy state
   * @param p - The particle
   */
  reset(p: LevyPathParticle): void {
    delete p.levy;
  }

  /** Updates the path generator (no-op) */
  update(): void {
    // nothing to do
  }
}
