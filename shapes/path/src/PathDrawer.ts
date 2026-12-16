import type { IShapeDrawData, IShapeDrawer } from "@tsparticles/core";
import type { PathParticle } from "./PathParticle.js";
import { drawPath } from "@tsparticles/path-utils";

/** SVG path shape drawer plugin */
export class PathDrawer implements IShapeDrawer<PathParticle> {
  /**
   * Draws the SVG path shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData<PathParticle>): void {
    const { context, particle, radius } = data;

    if (!particle.pathData) {
      return;
    }

    drawPath(context, radius, particle.pathData);
  }

  /**
   * Releases copied path data when the particle enters the pool
   * @param particle - The particle to process
   */
  particleDestroy(particle: PathParticle): void {
    delete particle.pathData;
  }

  /**
   * Initializes the path data for the particle
   * @param _container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(_container: unknown, particle: PathParticle): void {
    const shape = particle.shapeData;

    if (!shape || !Array.isArray(shape.segments)) {
      return;
    }

    particle.pathData = {
      half: shape.half,
      segments: shape.segments.map(segment => ({
        type: segment.type,
        values: segment.values.map(value => ({ ...value })),
      })),
    };
  }
}
