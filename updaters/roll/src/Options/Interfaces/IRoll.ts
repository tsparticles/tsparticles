import type {
  IOptionsColor,
  RangeValue,
  SingleOrMultiple,
} from "@tsparticles/core";
import type { IRollLight } from "./IRollLight.js";
import type { RollMode } from "../../RollMode.js";

/**
 * The roll options
 * [[include:Options/Particles/Roll.md]]
 */
export interface IRoll {
  /** The roll back color */
  backColor?: SingleOrMultiple<string> | IOptionsColor;
  /** The roll darken options */
  darken: IRollLight;
  /** Enables the roll */
  enable: boolean;
  /** The roll enlighten options */
  enlighten: IRollLight;
  /** The roll mode */
  mode: RollMode | keyof typeof RollMode;
  /** The roll speed */
  speed: RangeValue;
}
