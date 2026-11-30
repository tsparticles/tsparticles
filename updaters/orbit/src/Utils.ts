import {
  type IOklcha,
  degToRad,
  double,
  getStyleFromOklch,
  half,
} from "@tsparticles/core";
import type { OrbitContainer, OrbitParticle } from "./Types.js";

const minWidth = 0;

/**
 * Draws an ellipse for the given particle.
 * @param container - The container
 * @param context - The canvas context.
 * @param particle - The particle to draw.
 * @param fillColorValue - The particle fill color.
 * @param radius - The radius of the particle.
 * @param opacity - The opacity of the particle.
 * @param width - The width of the particle.
 * @param rotation - The rotation of the particle.
 * @param start - The start angle of the particle.
 * @param end - The end angle of the particle.
 */
export function drawEllipse(
  container: OrbitContainer,
  context: OffscreenCanvasRenderingContext2D,
  particle: OrbitParticle,
  fillColorValue: IOklcha | undefined,
  radius: number,
  opacity: number,
  width: number,
  rotation: number,
  start: number,
  end: number,
): void {
  if (width <= minWidth) {
    return;
  }

  const pos = particle.getPosition();

  if (fillColorValue) {
    context.strokeStyle = getStyleFromOklch(
      fillColorValue,
      container.hdr,
      opacity,
      container.peakNits,
      container.hdrMode,
      container.outputColorSpace,
    );
  }

  context.lineWidth = width;

  const rotationRadian = degToRad(rotation);

  context.beginPath();
  context.ellipse(
    pos.x,
    pos.y,
    radius * half,
    radius * double,
    rotationRadian,
    start,
    end,
  );
  context.stroke();
}
