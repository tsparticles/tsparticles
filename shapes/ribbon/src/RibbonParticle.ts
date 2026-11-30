import type {
  HdrMode,
  IDimension,
  RangeValue,
  Vector,
  Vector3d,
} from "@tsparticles/core";
import type { IRibbonData } from "./IRibbonData.js";

export interface IRibbonContainer {
  canvas: { size: IDimension };
  engine: { getRandom: () => number; getRandomFn: () => () => number };
  hdr: boolean;
  hdrMode: HdrMode;
  outputColorSpace: PredefinedColorSpace;
  peakNits: number;
}

interface IRibbonColorChannel {
  value: number;
}

export interface IRibbonColorAnimation {
  a: number;
  c: IRibbonColorChannel;
  h: IRibbonColorChannel;
  l: IRibbonColorChannel;
}

export interface IRibbonPoint {
  force: Vector;
  position: Vector;
  velocity: Vector;
}

export interface RibbonParticle {
  container: IRibbonContainer;
  fillColor?: IRibbonColorAnimation;
  getPosition: () => Vector3d;
  justWarped: boolean;
  options: { move: { enable: boolean } };
  position: Vector;
  ribbonBackColor?: string;
  ribbonBounds?: Vector;
  ribbonCountConfig?: RangeValue;
  ribbonDrag?: number;
  ribbonHead?: Vector;
  ribbonMass?: number;
  ribbonOffsets?: Vector;
  ribbonOscillationDistance?: number;
  ribbonOscillationSpeed?: number;
  ribbonParticleDist?: number;
  ribbonPoints?: IRibbonPoint[];
  ribbonPointsCount?: number;
  ribbonPreviousHead?: Vector;
  ribbonPreviousPosition?: Vector;
  ribbonTime?: number;
  ribbonVelocityInherit?: number;
  shapeData?: IRibbonData;
  velocity: Vector;
}
