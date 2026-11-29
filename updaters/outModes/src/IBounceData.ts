import type { IBounds, IParticle, OutMode, OutModeDirection } from "./Types.js";
import type { ICoordinates, IDimension } from "@tsparticles/core";

/** Bounce data interface for out mode handling */
export interface IBounceData {
  /** Particle bounds */
  bounds: IBounds;
  /** Canvas dimensions */
  canvasSize: IDimension;
  /** Out mode direction */
  direction: OutModeDirection;
  /** Position offset */
  offset: ICoordinates;
  /** Out mode type */
  outMode: OutMode | keyof typeof OutMode;
  /** True when particle-owned bounds report outside for this direction */
  outOfCanvas: boolean;
  /** The particle */
  particle: IParticle;
  /** Particle size */
  size: number;
}
