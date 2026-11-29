import type {
  IValueWithRandom,
  RotateDirection,
  RotateDirectionAlt,
} from "@tsparticles/core";
import type { IRotateAnimation } from "./IRotateAnimation.js";

/**
 * [[include:Options/Particles/Rotate.md]]
 */
export interface IRotate extends IValueWithRandom {
  animation: IRotateAnimation;
  direction:
    RotateDirection | keyof typeof RotateDirection | RotateDirectionAlt;
  path: boolean;
}
