import type { IShapeDrawData, IShapeDrawer } from "@tsparticles/core";
import { drawMatrix } from "./Utils.js";

/** Matrix shape drawer plugin */
export class MatrixDrawer implements IShapeDrawer {
  /**
   * Draws the matrix character shape
   * @param data - The data to handle
   */
  draw(data: IShapeDrawData): void {
    drawMatrix(data);
  }
}
