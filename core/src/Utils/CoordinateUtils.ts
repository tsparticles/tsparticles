import type {
  ICoordinates,
  ICoordinatesWithMode,
} from "../Interfaces/ICoordinates.js";
import type { IDimension } from "../Interfaces/IDimension.js";
import { PixelMode } from "../Enums/Modes/PixelMode.js";
import { percentDenominator } from "./Constants.js";

/** Resolves coordinates in percent mode against the canvas dimensions. */
export function getPosition(
  position: ICoordinatesWithMode,
  canvasSize: IDimension,
): ICoordinates {
  if (position.mode !== PixelMode.percent) {
    const { mode: _, ...coordinates } = position;

    return coordinates;
  }

  return {
    x: (position.x / percentDenominator) * canvasSize.width,
    y: (position.y / percentDenominator) * canvasSize.height,
  };
}
