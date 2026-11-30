import {
  type IShapeDrawData,
  type IShapeDrawer,
  executeOnSingleOrMultiple,
  isInArray,
  itemFromSingleOrMultiple,
} from "@tsparticles/core";
import type { TextContainer, TextParticle } from "./TextParticle.js";
import { drawText, validTypes } from "./Utils.js";
import { loadFont } from "@tsparticles/canvas-utils";

const firstIndex = 0,
  minLength = 0;

/**
 * Multiline text drawer
 */
export class TextDrawer implements IShapeDrawer<TextParticle> {
  /**
   * Draws the text shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData<TextParticle>): void {
    drawText(data);
  }

  /**
   * Loads the required fonts
   * @param container - The container to handle
   */
  async init(container: TextContainer): Promise<void> {
    const options = container.actualOptions;

    if (validTypes.find((t) => isInArray(t, options.particles.shape.type))) {
      const shapeOptions = validTypes
        .map((t) => options.particles.shape.options[t])
        .find((t) => !!t);

      if (!shapeOptions) {
        return;
      }

      const promises: Promise<void>[] = [];

      executeOnSingleOrMultiple(shapeOptions, (shape) => {
        promises.push(loadFont(shape.font, shape.weight));
      });

      await Promise.all(promises);
    }
  }

  /**
   * Releases particle-specific text layout when the particle enters the pool
   * @param particle - The particle to process
   */
  particleDestroy(particle: TextParticle): void {
    delete particle.textLines;
    delete particle.maxTextLength;
  }

  /**
   * Loads the text shape to the given particle
   * @param _container - the particles container
   * @param particle - the particle loading the text shape
   */
  particleInit(container: TextContainer, particle: TextParticle): void {
    if (!particle.shape || !validTypes.includes(particle.shape)) {
      return;
    }

    const character = particle.shapeData;

    if (character === undefined) {
      return;
    }

    const textData = character.value;

    if (!textData) {
      return;
    }

    particle.textLines =
      itemFromSingleOrMultiple(
        textData,
        particle.randomIndexData,
        undefined,
        container.engine.getRandomFn(),
      )?.split("\n") ?? [];
    particle.maxTextLength = particle.textLines.length
      ? Math.max(...particle.textLines.map((t) => t.length))
      : (particle.textLines[firstIndex]?.length ?? minLength);
  }
}
