import type { IShapeValues } from "@tsparticles/core";

export interface IGifShape extends IShapeValues {
  height: number;
  loopCount?: number;
  name?: string;
  src: string;
  width: number;
}
