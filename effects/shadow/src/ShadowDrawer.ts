import {
  type HdrMode,
  type IColorProvider,
  type ICoordinates,
  type IEffectDrawer,
  type IOklcha,
  type IOptionsColor,
  type IShapeDrawData,
  type IShapeValues,
  getStyleFromOklch,
  originPoint,
  rangeColorToOklch,
} from "@tsparticles/core";

const defaultShadowBlur = 0,
  defaultShadowOffsetValue = 0;

/**
 * Shadow effect shape data
 */
export interface IShadowData extends IShapeValues {
  /** Shadow blur radius */
  blur?: number;
  /** Shadow color */
  color?: IOptionsColor;
  /** Shadow offset */
  offset?: ICoordinates;
}

/**
 * Shadow effect particle extension type
 */
export interface ShadowParticle {
  /** Shadow effect data */
  effectData?: IShadowData;
  /** Shadow blur radius */
  shadowBlur?: number;
  /** Shadow color */
  shadowColor?: IOklcha;
  /** Shadow offset */
  shadowOffset?: ICoordinates;
}

/** Shadow effect drawer plugin */
export class ShadowDrawer implements IEffectDrawer {
  /** The particles container */
  readonly #container: ShadowContainer;
  /** The plugin manager */
  readonly #pluginManager: IColorProvider;

  /**
   * ShadowDrawer constructor
   * @param pluginManager - The plugin manager
   * @param container - The container to handle
   */
  constructor(pluginManager: IColorProvider, container: unknown) {
    this.#pluginManager = pluginManager;
    this.#container = container as ShadowContainer;
  }

  /**
   * Restores the canvas context after shadow rendering
   * @param data - The data to handle
   */
  drawAfter(data: IShapeDrawData): void {
    const { context } = data;

    context.restore();
  }

  /**
   * Applies shadow styles before particle rendering
   * @param data - The data to handle
   */
  drawBefore(data: IShapeDrawData): void {
    const { particle, context } = data,
      container = this.#container,
      shadowParticle = particle as ShadowParticle,
      shadowColor = shadowParticle.shadowColor,
      shadowOffset = shadowParticle.shadowOffset;

    if (!shadowColor) {
      return;
    }

    context.save();

    context.shadowBlur = shadowParticle.shadowBlur ?? defaultShadowBlur;
    context.shadowColor = getStyleFromOklch(
      shadowColor,
      container.hdr,
      undefined,
      container.peakNits,
      container.hdrMode,
      container.outputColorSpace,
    );
    context.shadowOffsetX = shadowOffset?.x ?? defaultShadowOffsetValue;
    context.shadowOffsetY = shadowOffset?.y ?? defaultShadowOffsetValue;
  }

  /** Clears shadow-specific state before a particle enters the pool. */
  particleDestroy(particle: ShadowParticle): void {
    delete particle.shadowBlur;
    delete particle.shadowColor;
    delete particle.shadowOffset;
  }

  /**
   * Initializes shadow-related particle properties
   * @param _container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(_container: unknown, particle: ShadowParticle): void {
    const effectData = particle.effectData,
      shadowColor = effectData?.color;

    particle.shadowColor = rangeColorToOklch(this.#pluginManager, shadowColor);
    particle.shadowBlur = effectData?.blur ?? defaultShadowBlur;
    particle.shadowOffset = effectData?.offset ?? originPoint;
  }
}

interface ShadowContainer {
  hdr: boolean;
  hdrMode?: HdrMode;
  outputColorSpace?: PredefinedColorSpace;
  peakNits?: number;
}
