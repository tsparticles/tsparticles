import {
  type IShapeDrawData,
  type IShapeDrawer,
  double,
  getRangeValue,
} from "@tsparticles/core";
import type {
  RoundedParticle,
  RoundedRectContainer,
} from "./RoundedParticle.js";
import { drawRoundedRect } from "./Utils.js";

const defaultRadius = 5;

/** Rounded rectangle shape drawer plugin */
export class RoundedRectDrawer implements IShapeDrawer {
  /**
   * Draws the rounded rectangle shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData): void {
    const { context, radius } = data,
      particle = data.particle as RoundedParticle,
      fixedRadius = radius * Math.SQRT1_2,
      fixedDiameter = fixedRadius * double,
      borderRadius = particle.borderRadius ?? defaultRadius;

    if ("roundRect" in context) {
      context.roundRect(
        -fixedRadius,
        -fixedRadius,
        fixedDiameter,
        fixedDiameter,
        borderRadius,
      );
    } else {
      drawRoundedRect(context, fixedRadius, fixedDiameter, borderRadius);
    }
  }

  /**
   * Initializes the rounded rectangle particle properties
   * @param container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(
    container: RoundedRectContainer,
    particle: RoundedParticle,
  ): void {
    const shapeData = particle.shapeData;

    particle.borderRadius =
      getRangeValue(
        shapeData?.radius ?? defaultRadius,
        container.engine.getRandomFn(),
      ) * container.retina.pixelRatio;
  }
}
