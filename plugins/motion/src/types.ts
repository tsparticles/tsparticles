import type { IMotion } from "./Options/Interfaces/IMotion.js";
import type { Motion } from "./Options/Classes/Motion.js";

/** Motion plugin options interface */
export interface IMotionOptions {
  motion?: IMotion;
}

/** Motion plugin options class */
export interface MotionOptions {
  motion?: Motion;
}

/** Container with motion capabilities */
export interface MotionContainer {
  actualOptions: MotionOptions;
  destroyed: boolean;
  retina: { reduceFactor: number };
  refresh(): Promise<void>;
}
