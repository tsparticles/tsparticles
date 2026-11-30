import type { ICoordinates } from "./ICoordinates.js";
import type { IDelta } from "./IDelta.js";

/** Data passed to shape and effect draw callbacks. */
export interface IShapeDrawData<TParticle = { shapeData?: unknown }> {
  /** The canvas context for drawing. */
  context: OffscreenCanvasRenderingContext2D;
  /** The delta between the current and previous frame. */
  delta: IDelta;
  /** The position used for drawing (already scaled). */
  drawPosition: ICoordinates;
  /** The particle radius used for drawing (already scaled). */
  drawRadius: number;
  /** The scale applied for drawing. */
  drawScale: number;
  /** The particle fill status. */
  fill: boolean;
  /** The particle opacity. */
  opacity: number;
  /** The particle to be drawn using the shape. */
  particle: TParticle;
  /** The device pixel ratio, used for retina displays. */
  pixelRatio: number;
  /** The original position of the particle (before zoom transformations). */
  position: ICoordinates;
  /** The particle radius. */
  radius: number;
  /** The particle stroke status. */
  stroke: boolean;
  /** The transform data of the particle. */
  transformData: { a: number; b: number; c: number; d: number };
}
