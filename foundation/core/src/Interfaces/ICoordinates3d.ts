import type { ICoordinates } from "./ICoordinates.js";

/** Shared three-dimensional coordinate contract. */
export interface ICoordinates3d extends ICoordinates {
  /** The z coordinate. */
  z: number;
}
