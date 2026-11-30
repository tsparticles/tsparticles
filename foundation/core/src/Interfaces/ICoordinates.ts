import type { PixelMode } from "../Enums/Modes/PixelMode.js";

/** Shared two-dimensional coordinate contract. */
export interface ICoordinates {
  /** The x coordinate. */
  x: number;
  /** The y coordinate. */
  y: number;
}

/** Coordinates interpreted as pixels or percentages. */
export interface ICoordinatesWithMode extends ICoordinates {
  mode: PixelMode | keyof typeof PixelMode;
}

/** Center coordinates with radius and pixel mode. */
export interface ICenterCoordinates extends ICoordinatesWithMode {
  radius: number;
}
