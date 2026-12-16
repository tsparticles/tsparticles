import type { ISide } from "./ISide.js";
import { PolygonDrawerBase } from "./PolygonDrawerBase.js";
import type { PolygonParticle } from "./PolygonParticle.js";

const yFactor = 2.66,
  sidesFactor = 3;

/** Polygon shape drawer plugin */
export class PolygonDrawer extends PolygonDrawerBase {
  /**
   * Gets the side data for the polygon
   * @param particle - The particle to process
   * @param radius - The radius
   * @returns The result
   */
  getSidesData(particle: PolygonParticle, radius: number): ISide {
    const { sides } = particle;

    return {
      count: {
        denominator: 1,
        numerator: sides,
      },
      length: (radius * yFactor) / (sides / sidesFactor),
    };
  }
}
