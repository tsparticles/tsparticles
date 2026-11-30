import {
  type IShapeDrawData,
  type IShapeDrawer,
  getRangeValue,
} from "@tsparticles/core";
import type { StarContainer, StarParticle } from "./StarParticle.js";
import { drawStar } from "./Utils.js";

const defaultInset = 2,
  defaultSides = 5;

/** Star shape drawer plugin */
export class StarDrawer implements IShapeDrawer {
  /**
   * Draws the star shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData): void {
    drawStar({ ...data, particle: data.particle as StarParticle });
  }

  /**
   * Gets the number of sides for this shape
   * @param particle - The particle to process
   * @returns The numeric value
   */
  getSidesCount(particle: { shapeData?: unknown }): number {
    const starParticle = particle as StarParticle,
      star = starParticle.shapeData;

    return Math.round(
      getRangeValue(
        star?.sides ?? defaultSides,
        starParticle.container.engine.getRandomFn(),
      ),
    );
  }

  /**
   * Initializes the star inset for the particle
   * @param _container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(container: StarContainer, particle: StarParticle): void {
    const star = particle.shapeData;

    particle.starInset = getRangeValue(
      star?.inset ?? defaultInset,
      container.engine.getRandomFn(),
    );
  }
}
