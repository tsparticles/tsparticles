/* eslint-disable @typescript-eslint/no-magic-numbers */
import type {
  IBranchesInertiaOptions,
  IBranchesPathOptions,
} from "./IBranchesPathOptions.js";
import {
  type IPathGeneratorContainer,
  Vector,
  doublePI,
} from "@tsparticles/core";
import type { BranchesPathParticle } from "./BranchesPathParticle.js";
import type { IMovePathGenerator } from "@tsparticles/plugin-move";

const defaultOptions = {
  segmentLength: 20,
  branchChance: 0.2,
  maxAngle: Math.PI / 3,
  speedVariation: 0.3,
  inertia: {
    enable: false,
    factor: 0.1,
  },
};

/** Branches path generator plugin */
export class BranchesPathGenerator implements IMovePathGenerator {
  /** Branches path options */
  readonly options: IBranchesPathOptions;
  /** The particles container */
  readonly #container;
  /** The result vector */
  readonly #res: Vector;

  /**
   * BranchesPathGenerator constructor
   * @param container - The container to handle
   */
  constructor(container: IPathGeneratorContainer) {
    this.#container = container;
    this.#res = Vector.origin;

    this.options = {
      ...defaultOptions,
      inertia: { ...defaultOptions.inertia },
    };
  }

  /**
   * Generates the next movement vector for the particle
   * @param p - The particle
   * @returns The result
   */
  generate(p: BranchesPathParticle): Vector {
    const opts = this.options;

    p.branching ??= {
      angle: this.#container.engine.getRandom() * doublePI,
      remaining: opts.segmentLength,
      baseSpeed: p.velocity.length,
      speed: p.velocity.length,
    };

    const b = p.branching;

    if (b.remaining <= 0) {
      const branch =
          this.#container.engine.getRandom() < (opts.branchChance ?? 0),
        maxAngle = opts.maxAngle ?? defaultOptions.maxAngle,
        delta =
          (this.#container.engine.getRandom() * 2 - 1) *
          (branch ? maxAngle : maxAngle * 0.3);

      b.angle += delta;
      b.remaining = opts.segmentLength;

      const speedFactor =
        1 +
        (this.#container.engine.getRandom() * 2 - 1) *
          (opts.speedVariation ?? 0);

      b.speed = b.baseSpeed * speedFactor;
    }

    b.remaining -= b.speed;

    const targetX = Math.cos(b.angle) * b.speed,
      targetY = Math.sin(b.angle) * b.speed,
      inertia = opts.inertia;

    if (inertia?.enable) {
      const factor = inertia.factor ?? 0.1;

      p.velocity.x += (targetX - p.velocity.x) * factor;
      p.velocity.y += (targetY - p.velocity.y) * factor;

      this.#res.x = p.velocity.x;
      this.#res.y = p.velocity.y;
    } else {
      p.velocity.x = 0;
      p.velocity.y = 0;

      this.#res.x = targetX;
      this.#res.y = targetY;
    }

    return this.#res;
  }

  /** Initializes the path generator options */
  init(): void {
    const source = this.#container.actualOptions.particles.move.path.options;

    this.options.segmentLength =
      (source["segmentLength"] as number | undefined) ??
      this.options.segmentLength;
    this.options.branchChance =
      (source["branchChance"] as number | undefined) ??
      this.options.branchChance;
    this.options.maxAngle =
      (source["maxAngle"] as number | undefined) ?? this.options.maxAngle;
    this.options.speedVariation =
      (source["speedVariation"] as number | undefined) ??
      this.options.speedVariation;

    const inertiaSource = source["inertia"] as
      IBranchesInertiaOptions | undefined;

    if (inertiaSource) {
      const inertiaOptions = { ...defaultOptions.inertia };

      inertiaOptions.enable = inertiaSource.enable ?? inertiaOptions.enable;
      inertiaOptions.factor = inertiaSource.factor ?? inertiaOptions.factor;

      this.options.inertia = inertiaOptions;
    }
  }

  /**
   * Resets the particle branching state
   * @param p - The particle
   */
  reset(p: BranchesPathParticle): void {
    delete p.branching;
  }

  /** Updates the path generator (no-op) */
  update(): void {
    // nothing to do
  }
}
