import {
  type HdrMode,
  type IShapeDrawData,
  type IShapeDrawer,
  deepExtend,
} from "@tsparticles/core";
import type { CardParticle } from "../CardParticle.js";
import type { ICardData } from "../ICardData.js";
import { drawRoundedCard } from "../utils.js";

interface CardContainer {
  canvas: { render: { settings?: CanvasRenderingContext2DSettings } };
  hdr: boolean;
  hdrMode?: HdrMode;
  outputColorSpace?: PredefinedColorSpace;
  peakNits?: number;
}

/** Card drawer plugin */
export class CardDrawer implements IShapeDrawer<CardParticle> {
  /** The particles container */
  readonly #container: CardContainer;

  /**
   * CardDrawer constructor
   * @param container - The container to handle
   */
  constructor(container: unknown) {
    this.#container = container as CardContainer;
  }

  /**
   * Draws the card shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData<CardParticle>): void {
    const { context, particle, opacity, radius } = data;

    if (!particle.cardData) {
      return;
    }

    const defaultOpacity = context.globalAlpha,
      container = this.#container;

    context.globalAlpha = opacity;

    drawRoundedCard(
      context,
      radius,
      particle.cardData,
      container.hdr,
      particle.isShowingBack(),
      container.canvas.render.settings,
      container.peakNits,
      container.hdrMode,
      container.outputColorSpace,
    );

    context.globalAlpha = defaultOpacity;
  }

  /**
   * Releases copied card data when the particle enters the pool
   * @param particle - The particle to process
   */
  particleDestroy(particle: CardParticle): void {
    delete particle.cardData;
  }

  /**
   * Initializes the card shape on the particle
   * @param _container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(_container: CardContainer, particle: CardParticle): void {
    const shape = particle.shapeData;

    if (!shape) {
      return;
    }

    particle.cardData = deepExtend({}, shape) as ICardData;
  }
}
