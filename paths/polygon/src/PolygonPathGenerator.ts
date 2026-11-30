/* eslint-disable @typescript-eslint/no-magic-numbers */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import {
  type ICoordinates,
  type IPathGeneratorContainer,
  Vector,
  deepExtend,
} from "@tsparticles/core";
import type { IMovePathGenerator } from "@tsparticles/plugin-move";

import type { IPolygonPathOptions } from "./IPolygonPathOptions.js";
import type { PolygonPathParticle } from "./PolygonPathParticle.js";

const defaultOptions = {
  sides: 6,
  turnSteps: 20,
  angle: 30,
};

/** Polygon path generator plugin */
export class PolygonPathGenerator implements IMovePathGenerator {
  /** Direction list for polygon movement */
  dirsList: ICoordinates[];
  /** Polygon path options */
  readonly options;
  /** The particles container */
  readonly #container;
  /** The result vector */
  readonly #res: Vector;

  /**
   * PolygonPathGenerator constructor
   * @param container - The container to handle
   */
  constructor(container: IPathGeneratorContainer) {
    this.#container = container;
    this.#res = Vector.origin;
    this.dirsList = [];
    this.options = deepExtend({}, defaultOptions) as IPolygonPathOptions;
  }

  /**
   * Generates the next movement vector along polygon vertices
   * @param p - The particle
   * @returns The result
   */
  generate(p: PolygonPathParticle): Vector {
    const { sides, turnSteps } = this.options;

    p.hexStep ??= 0;
    p.hexDirection ??=
      sides === 6
        ? ((this.#container.engine.getRandom() * 3) | 0) * 2
        : (this.#container.engine.getRandom() * sides) | 0;
    p.hexSpeed ??= p.velocity.length;

    if (p.hexStep % turnSteps === 0) {
      p.hexDirection =
        this.#container.engine.getRandom() > 0.5
          ? (p.hexDirection + 1) % sides
          : (p.hexDirection + sides - 1) % sides;
    }

    p.velocity.x = 0;
    p.velocity.y = 0;

    p.hexStep++;

    const direction = this.dirsList[p.hexDirection]!;

    this.#res.x = direction.x * p.hexSpeed;
    this.#res.y = direction.y * p.hexSpeed;

    return this.#res;
  }

  /** Initializes the path generator options */
  init(): void {
    const container = this.#container,
      sourceOptions = container.actualOptions.particles.move.path.options;

    this.options.sides =
      (sourceOptions["sides"] as number) > 0
        ? (sourceOptions["sides"] as number)
        : this.options.sides;
    this.options.angle =
      (sourceOptions["angle"] as number | undefined) ?? this.options.angle;
    this.options.turnSteps =
      (sourceOptions["turnSteps"] as number) >= 0
        ? (sourceOptions["turnSteps"] as number)
        : this.options.turnSteps;

    this.#createDirs();
  }

  /**
   * Resets the particle polygon state
   * @param particle - The particle to process
   */
  reset(particle: PolygonPathParticle): void {
    delete particle.hexStep;
    delete particle.hexDirection;
    delete particle.hexSpeed;
  }

  /** Updates the path generator (no-op) */
  update(): void {
    // do nothing
  }

  #createDirs(): void {
    const options = this.options;

    this.dirsList = [];

    for (let i = 0; i < 360; i += 360 / options.sides) {
      const angle = options.angle + i;

      this.dirsList.push(
        Vector.create(
          Math.cos((angle * Math.PI) / 180),
          Math.sin((angle * Math.PI) / 180),
        ),
      );
    }
  }
}
