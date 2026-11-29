import type { IShapeValues, SingleOrMultiple } from "@tsparticles/core";

/**
 */
export interface ITextShape extends IShapeValues {
  font?: string;
  style?: string;
  value?: SingleOrMultiple<string>;
  weight?: string;
}
