import type { IShapeDrawData } from "./IShapeDrawData.js";

/** Minimal shape drawer contract shared by engine-independent extensions. */
export interface IShapeDrawer<TParticle = { shapeData?: unknown }> {
  /** Draws the shape. */
  draw(data: IShapeDrawData<TParticle>): void;
  /** Returns the number of sides used by the shape. */
  getSidesCount?(particle: TParticle): number;
}
