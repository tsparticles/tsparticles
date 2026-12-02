import {
  type HdrMode,
  type IEffectDrawer,
  type IOklcha,
  type IShapeDrawData,
  doublePI,
  getStyleFromOklch,
  percentDenominator,
} from "@tsparticles/core";

interface BubbleParticle {
  container: {
    hdr: boolean;
    hdrMode?: HdrMode;
    outputColorSpace?: PredefinedColorSpace;
    peakNits?: number;
  };
}

const defaultAngle = 0,
  bubbleFactor = 3,
  bubbleHighlightAlphaByte = 0x99,
  fullAlphaByte = 0xff,
  // Alpha from the previous #RGBA highlight style, retained exactly.
  bubbleHighlightAlpha = bubbleHighlightAlphaByte / fullAlphaByte,
  bubbleHighlightColor: IOklcha = {
    a: bubbleHighlightAlpha,
    c: 0,
    h: 0,
    l: percentDenominator,
  };

/** Bubble effect drawer plugin */
export class BubbleDrawer implements IEffectDrawer<BubbleParticle> {
  /**
   * Draws the bubble highlight after particle rendering
   * @param data - The data to handle
   */
  drawAfter(data: IShapeDrawData<BubbleParticle>): void {
    const { context, radius } = data,
      { container } = data.particle,
      bubbleRadius = radius / bubbleFactor;

    context.beginPath();
    context.arc(bubbleRadius, -bubbleRadius, bubbleRadius, defaultAngle, doublePI, false);
    context.closePath();
    context.fillStyle = getStyleFromOklch(
      bubbleHighlightColor,
      container.hdr,
      1,
      container.peakNits,
      container.hdrMode,
      container.outputColorSpace,
    );
    context.fill();
  }
}
