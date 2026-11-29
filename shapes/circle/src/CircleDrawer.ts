import {
  type IShapeDrawData,
  type IShapeDrawer,
  half,
} from "@tsparticles/core";
import type { CircleParticle } from "./CircleParticle.js";
import { drawCircle } from "./Utils.js";

const sides = 12,
  maxAngle = 360,
  minAngle = 0,
  degreesToRadians = Math.PI / (maxAngle * half);

/** Circle shape drawer plugin */
export class CircleDrawer implements IShapeDrawer<CircleParticle> {
  /**
   * Draws the circle shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData<CircleParticle>): void {
    drawCircle(data);
  }

  /**
   * Gets the number of sides for this shape
   * @returns The numeric value
   */
  getSidesCount(): number {
    return sides;
  }

  /**
   * Initializes circle-specific particle properties
   * @param _container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(_container: unknown, particle: CircleParticle): void {
    const shapeData = particle.shapeData,
      angle = shapeData?.angle ?? {
        max: maxAngle,
        min: minAngle,
      };

    particle.circleRange =
      typeof angle === "number"
        ? {
            min: minAngle,
            max: angle * degreesToRadians,
          }
        : {
            min: angle.min * degreesToRadians,
            max: angle.max * degreesToRadians,
          };
  }
}
