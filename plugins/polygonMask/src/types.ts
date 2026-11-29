import type {
  HdrMode,
  IColorProvider,
  ICoordinates,
  IDelta,
  IDimension,
  IEngine,
  IPluginManager,
  Vector,
} from "@tsparticles/core";
import type {
  SVGPathSegArcAbs,
  SVGPathSegArcRel,
  SVGPathSegCurvetoCubicAbs,
  SVGPathSegCurvetoCubicRel,
  SVGPathSegCurvetoCubicSmoothAbs,
  SVGPathSegCurvetoCubicSmoothRel,
  SVGPathSegCurvetoQuadraticAbs,
  SVGPathSegCurvetoQuadraticRel,
  SVGPathSegCurvetoQuadraticSmoothAbs,
  SVGPathSegCurvetoQuadraticSmoothRel,
  SVGPathSegLinetoAbs,
  SVGPathSegLinetoRel,
  SVGPathSegMovetoAbs,
  SVGPathSegMovetoRel,
} from "./pathseg.js";
import type { IPolygonMask } from "./Options/Interfaces/IPolygonMask.js";
import type { PolygonMask } from "./Options/Classes/PolygonMask.js";

/** SVG path segment types with absolute coordinates */
export type SvgAbsoluteCoordinatesTypes =
  | SVGPathSegArcAbs
  | SVGPathSegCurvetoCubicAbs
  | SVGPathSegCurvetoCubicSmoothAbs
  | SVGPathSegCurvetoQuadraticAbs
  | SVGPathSegCurvetoQuadraticSmoothAbs
  | SVGPathSegLinetoAbs
  | SVGPathSegMovetoAbs;

/** SVG path segment types with relative coordinates */
export type SvgRelativeCoordinatesTypes =
  | SVGPathSegArcRel
  | SVGPathSegCurvetoCubicRel
  | SVGPathSegCurvetoCubicSmoothRel
  | SVGPathSegCurvetoQuadraticRel
  | SVGPathSegCurvetoQuadraticSmoothRel
  | SVGPathSegLinetoRel
  | SVGPathSegMovetoRel;

/** Plugin options consumed by the polygon-mask option loader. */
export interface IPolygonMaskOptions {
  polygon?: IPolygonMask;
}

/** Loaded plugin options consumed by the polygon-mask option loader. */
export interface PolygonMaskOptions {
  polygon?: PolygonMask;
}

/** Color-capable plugin manager methods used by color loading and rendering. */
export type PolygonMaskPluginManager = IPluginManager & IColorProvider;

/** Particle fields read or updated by polygon-mask collision handling. */
export interface PolygonMaskParticle {
  initialPosition: ICoordinates;
  position: ICoordinates;
  velocity: Vector;
  getPosition(): ICoordinates;
  getRadius(): number;
}

/** Out-mode direction values accepted by the polygon boundary hook. */
export type PolygonMaskOutDirection = "bottom" | "left" | "right" | "top";

/** Container shape required by polygon mask rendering and geometry. */
export interface PolygonMaskContainer {
  actualOptions: PolygonMaskOptions & {
    particles: { number: { value: number } };
  };
  canvas: { size: IDimension };
  engine: {
    getRandom(): number;
    getRandomFn(): () => number;
  };
  hdr: boolean;
  hdrMode?: HdrMode;
  outputColorSpace: PredefinedColorSpace;
  particles: {
    count: number;
    addParticle(position: ICoordinates): void;
    redraw(): Promise<void>;
  };
  peakNits?: number;
  retina: { pixelRatio: number };
  dispatchEvent(event: string): void;
}

/** Container plugin hooks implemented by the polygon-mask instance. */
export interface PolygonMaskContainerPlugin {
  clickPositionValid(position: ICoordinates): boolean;
  draw(context: OffscreenCanvasRenderingContext2D, delta?: IDelta): void;
  particleBounce(
    particle: PolygonMaskParticle,
    delta: IDelta,
    direction: PolygonMaskOutDirection,
  ): boolean;
  particlePosition(
    position?: ICoordinates,
    particle?: PolygonMaskParticle,
  ): ICoordinates | undefined;
  particlesInitialization(): boolean;
  resize(): void;
  stop(): void;
}

/** Engine capabilities used by the polygon-mask loader. */
export type PolygonMaskEngine = IEngine & {
  pluginManager: PolygonMaskPluginManager;
};
