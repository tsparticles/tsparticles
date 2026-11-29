import {
  type IShapeDrawData,
  type IShapeDrawer,
  getRangeValue,
} from "@tsparticles/core";
import type { ISide } from "./ISide.js";
import type { PolygonParticle } from "./PolygonParticle.js";
import { drawPolygon } from "./Utils.js";

const defaultSides = 5;

/** Base class for polygon-based shape drawers */
export abstract class PolygonDrawerBase implements IShapeDrawer {
  /**
   * Draws the polygon shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData): void {
    const { radius } = data,
      particle = data.particle as PolygonParticle,
      side = this.getSidesData(particle, radius);

    drawPolygon(data, side);
  }

  /**
   * Gets the number of sides for the polygon
   * @param particle - The particle to process
   * @returns The numeric value
   */
  getSidesCount(particle: { shapeData?: unknown }): number {
    const polygonParticle = particle as PolygonParticle,
      polygon = polygonParticle.shapeData;

    return Math.round(
      getRangeValue(
        polygon?.sides ?? defaultSides,
        polygonParticle.container.engine.getRandomFn(),
      ),
    );
  }

  /**
   * Gets the side data for computing polygon vertices
   * @returns The result
   */
  abstract getSidesData(particle: PolygonParticle, radius: number): ISide;
}
