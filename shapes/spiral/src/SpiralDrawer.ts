import {
  type IShapeDrawData,
  type IShapeDrawer,
  getRangeValue,
} from "@tsparticles/core";
import type { SpiralContainer, SpiralParticle } from "./SpiralParticle.js";
import { drawSpiral } from "./Utils.js";

const defaultInnerRadius = 1,
  defaultLineSpacing = 1,
  defaultWidthFactor = 10;

/** Spiral shape drawer plugin */
export class SpiralDrawer implements IShapeDrawer<SpiralParticle> {
  /**
   * Draws the spiral shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData<SpiralParticle>): void {
    drawSpiral(data);
  }

  /**
   * Initializes spiral-specific particle properties
   * @param container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(container: SpiralContainer, particle: SpiralParticle): void {
    const pixelRatio = container.retina.pixelRatio,
      shapeData = particle.shapeData;

    particle.spiralInnerRadius =
      getRangeValue(
        shapeData?.innerRadius ?? defaultInnerRadius,
        container.engine.getRandomFn(),
      ) * pixelRatio;
    particle.spiralLineSpacing =
      getRangeValue(
        shapeData?.lineSpacing ?? defaultLineSpacing,
        container.engine.getRandomFn(),
      ) * pixelRatio;
    particle.spiralWidthFactor = getRangeValue(
      shapeData?.widthFactor ?? defaultWidthFactor,
      container.engine.getRandomFn(),
    );
  }
}
