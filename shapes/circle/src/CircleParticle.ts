import type { ICircleShapeData } from "./ICircleShapeData.js";
import type { IRangeValue } from "@tsparticles/core";

export interface CircleParticle {
  circleRange?: IRangeValue;
  shapeData?: ICircleShapeData;
}
