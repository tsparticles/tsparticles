import type { ISide } from "./ISide.js";
import { PolygonDrawerBase } from "./PolygonDrawerBase.js";
import type { PolygonParticle } from "./PolygonParticle.js";

const sides = 3,
  yFactor = 2.66,
  sidesFactor = 3;

/** Triangle shape drawer plugin */
export class TriangleDrawer extends PolygonDrawerBase {
  /**
   * Gets the sides count for a triangle
   * @returns The numeric value
   */
  override getSidesCount(): number {
    return sides;
  }

  /**
   * Gets the side data for the triangle
   * @param _particle - The particle to process
   * @param radius - The radius
   * @returns The result
   */
  getSidesData(_particle: PolygonParticle, radius: number): ISide {
    return {
      count: {
        denominator: 1,
        numerator: sides,
      },
      length: (radius * yFactor) / (sides / sidesFactor),
    };
  }
}
