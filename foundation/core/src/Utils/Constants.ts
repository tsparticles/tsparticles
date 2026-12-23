import type { ICoordinates3d } from "../Interfaces/ICoordinates3d.js";

/** Shared numeric values used by extension utilities. */
export const defaultAlpha = 1,
  defaultRgbMin = 0,
  inverseFactorNumerator = 1,
  identity = 1,
  lengthOffset = 1,
  minRadius = 0,
  minIndex = 0,
  millisecondsToSeconds = 1000,
  none = 0,
  half = 0.5,
  quarter = 0.25,
  double = 2,
  doublePI = Math.PI * double,
  squareExp = 2,
  triple = 3,
  percentDenominator = 100,
  randomColorValue = "random",
  midColorValue = "mid",
  originPoint: ICoordinates3d = { x: 0, y: 0, z: 0 };
