/** Shared options contract for custom particle shapes. */
export interface IShapeValues<TParticlesOptions = unknown> {
  [key: string]: unknown;

  /** Whether the shape path should be closed. */
  close?: boolean;
  /** Particle options specific to the shape. */
  particles?: TParticlesOptions;
}
