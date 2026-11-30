import type { ArrowContainer, ArrowParticle } from "./ArrowParticle.js";
import {
  type IShapeDrawData,
  type IShapeDrawer,
  getRangeValue,
} from "@tsparticles/core";
import { drawArrow } from "./Utils.js";

const defaultHeightFactor = 0.5,
  defaultHeadWidthFactor = 0.2,
  defaultBodyHeightFactor = 0.5;

/** Arrow shape drawer plugin */
export class ArrowDrawer implements IShapeDrawer<ArrowParticle> {
  /**
   * Draws the arrow shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData<ArrowParticle>): void {
    drawArrow(data);
  }

  /**
   * Initializes arrow-specific particle properties
   * @param _container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(container: ArrowContainer, particle: ArrowParticle): void {
    const shapeData = particle.shapeData;

    particle.heightFactor = getRangeValue(
      shapeData?.heightFactor ?? defaultHeightFactor,
      container.engine.getRandomFn(),
    );
    particle.headWidthFactor = getRangeValue(
      shapeData?.headWidthFactor ?? defaultHeadWidthFactor,
      container.engine.getRandomFn(),
    );
    particle.bodyHeightFactor = getRangeValue(
      shapeData?.bodyHeightFactor ?? defaultBodyHeightFactor,
      container.engine.getRandomFn(),
    );
  }
}
