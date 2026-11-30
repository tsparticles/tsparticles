import type {
  IOptionsColor,
  RangeValue,
  RecursivePartial,
} from "@tsparticles/core";
import type { IAbsorberLife } from "./IAbsorberLife.js";
import type { IAbsorberSize } from "./IAbsorberSize.js";
import type { IAbsorberSplit } from "./IAbsorberSplit.js";

export interface IRangedCoordinates {
  x: RangeValue;
  y: RangeValue;
}

/**
 * Absorber options
 * [[include:Options/Plugins/Absorbers.md]]
 */
export interface IAbsorber {
  /** Absorber color */
  color: string | IOptionsColor;
  /** Enables particle destruction, if disabled the particle is randomly respawned */
  destroy: boolean;
  /** Enables dragging on absorbers */
  draggable: boolean;
  /** Absorber life */
  life: IAbsorberLife;
  /** Absorber name */
  name?: string;
  /** Absorber opacity */
  opacity: number;
  /** Enables particle orbits around the absorber */
  orbits: boolean;
  /** Position in percentages of the canvas size */
  position?: RecursivePartial<IRangedCoordinates>;
  /** Absorber size options */
  size: IAbsorberSize;
  /** Splits the absorber after reaching a configured size limit */
  split: IAbsorberSplit;
}
