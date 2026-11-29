import type { IShapeDrawData } from "./IShapeDrawData.js";

/** Shared draw hooks implemented by particle effects. */
export interface IEffectDrawer<TParticle = unknown> {
  /** Draws an effect after the particle. */
  drawAfter?(data: IShapeDrawData<TParticle>): void;
  /** Draws an effect before the particle. */
  drawBefore?(data: IShapeDrawData<TParticle>): void;
  /** Clears effect-owned particle state before reuse. */
  particleDestroy?(particle: TParticle): void;
  /** Initializes effect-owned state on a particle. */
  particleInit?(container: unknown, particle: TParticle): void;
}
