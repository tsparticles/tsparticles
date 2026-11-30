import {
  type IShapeDrawData,
  type IShapeDrawer,
  getRangeValue,
} from "@tsparticles/core";
import type { RoundedContainer, RoundedParticle } from "./RoundedParticle.js";
import { polygon, roundedPath } from "./Utils.js";

const defaultSides = 5,
  defaultRadius = 5;

/** Rounded polygon shape drawer plugin */
export class RoundedPolygonDrawer implements IShapeDrawer {
  /**
   * Draws the rounded polygon shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData): void {
    const { context, radius } = data,
      particle = data.particle as RoundedParticle;

    roundedPath(
      context,
      polygon(particle.sides, radius),
      particle.borderRadius ?? defaultRadius,
    );
  }

  /**
   * Gets the number of sides
   * @param particle - The particle to process
   * @returns The numeric value
   */
  getSidesCount(particle: { shapeData?: unknown }): number {
    const roundedParticle = particle as RoundedParticle,
      roundedPolygon = roundedParticle.shapeData;

    return Math.round(
      getRangeValue(
        roundedPolygon?.sides ?? defaultSides,
        roundedParticle.container.engine.getRandomFn(),
      ),
    );
  }

  /**
   * Initializes the rounded polygon particle properties
   * @param container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(container: RoundedContainer, particle: RoundedParticle): void {
    const shapeData = particle.shapeData;

    particle.borderRadius =
      Math.round(
        getRangeValue(
          shapeData?.radius ?? defaultSides,
          container.engine.getRandomFn(),
        ),
      ) * container.retina.pixelRatio;
  }
}
