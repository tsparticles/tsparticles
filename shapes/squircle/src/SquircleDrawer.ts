import {
  type IShapeDrawData,
  type IShapeDrawer,
  getRangeValue,
} from "@tsparticles/core";
import type {
  SquircleContainer,
  SquircleParticle,
} from "./SquircleParticle.js";
import { defaultExponent, defaultSteps, drawSquircle } from "./Utils.js";

/** Squircle shape drawer plugin */
export class SquircleDrawer implements IShapeDrawer {
  /**
   * Draws the squircle shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData): void {
    drawSquircle(data);
  }

  /**
   * Initializes squircle-specific particle properties
   * @param _container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(container: SquircleContainer, particle: SquircleParticle): void {
    const shapeData = particle.shapeData;

    particle.squircleExponent = getRangeValue(
      shapeData?.exponent ?? defaultExponent,
      container.engine.getRandomFn(),
    );
    particle.squircleSteps = getRangeValue(
      shapeData?.steps ?? defaultSteps,
      container.engine.getRandomFn(),
    );
  }
}
