import type {
  ICoordinates,
  IDelta,
  IDimension,
  RangeValue,
} from "@tsparticles/core";

export enum OutMode {
  bounce = "bounce",
  none = "none",
  out = "out",
  destroy = "destroy",
  split = "split",
}

export enum OutModeDirection {
  bottom = "bottom",
  left = "left",
  right = "right",
  top = "top",
}

export const ParticleOutType = {
  normal: "normal",
  inside: "inside",
  outside: "outside",
} as const;

export interface IBounds {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

export interface IOutModes {
  bottom?: OutMode;
  default: OutMode;
  left?: OutMode;
  right?: OutMode;
  top?: OutMode;
}

export interface IParticle {
  container: IContainer;
  destroyed: boolean;
  direction: number;
  initialPosition: ICoordinates;
  justWarped: boolean;
  moveCenter: ICoordinates & { radius: number };
  offset: ICoordinates;
  options: {
    bounce: {
      horizontal: { value: RangeValue };
      vertical: { value: RangeValue };
    };
    move: {
      distance: { horizontal?: boolean; vertical?: boolean };
      gravity: { enable: boolean; inverse: boolean };
      outModes: IOutModes;
      warp: boolean;
    };
  };
  outType: keyof typeof ParticleOutType;
  position: ICoordinates;
  spawning: boolean;
  velocity: ICoordinates & { angle: number };
  destroy(split?: boolean): void;
  getPosition(): ICoordinates;
  getRadius(): number;
  isInsideCanvasForOutMode(
    outMode: OutMode | keyof typeof OutMode,
    direction: OutModeDirection,
  ): boolean;
}

export interface IContainerPlugin {
  particleBounce?(
    particle: IParticle,
    delta: IDelta,
    direction: OutModeDirection,
  ): boolean;
}

export interface IContainer {
  canvas: { size: IDimension };
  engine: { getRandom(): number; getRandomFn(): () => number };
  plugins: IContainerPlugin[];
}

export interface IParticleUpdater {
  init(particle: IParticle): void;
  isEnabled(particle: IParticle): boolean;
  update(particle: IParticle, delta: IDelta): void;
}
