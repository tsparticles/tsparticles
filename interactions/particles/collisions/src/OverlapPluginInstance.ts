import type { CollisionParticle, ICollisionContainer } from "./Types.js";
import { type ICoordinates, getDistanceSq } from "@tsparticles/core";
import { ErrorCodes } from "./ErrorCodes.js";
import { getErrorMessage } from "./ErrorUtils.js";

const minRetries = 0;

export class OverlapPluginInstance {
  readonly #container: ICollisionContainer;

  constructor(container: ICollisionContainer) {
    this.#container = container;
  }

  checkParticlePosition(
    particle: CollisionParticle,
    position: ICoordinates,
    tryCount: number,
  ): boolean {
    return !this.#hasOverlaps(particle, position, tryCount);
  }

  #hasOverlaps(
    particle: CollisionParticle,
    pos: ICoordinates,
    tryCount: number,
  ): boolean {
    const collisionsOptions = particle.options.collisions;

    if (!collisionsOptions?.enable) {
      return false;
    }

    const overlapOptions = collisionsOptions.overlap;

    if (overlapOptions.enable) {
      return false;
    }

    const retries = overlapOptions.retries;

    if (retries >= minRetries && tryCount > retries) {
      throw new Error(getErrorMessage(ErrorCodes.overlapNotPlaced));
    }

    return !!this.#container.particles.array.find((p) => {
      const radius = particle.getRadius() + p.getRadius();

      return radius > 0 && getDistanceSq(pos, p.position) < radius * radius;
    });
  }
}
