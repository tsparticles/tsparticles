import type {
  ICoordinates,
  ICoordinates3d,
  IDelta,
  IEngine,
  IPathGeneratorContainer,
  IPluginManager,
  Vector,
} from "@tsparticles/core";
import type { IMovePathGenerator } from "./IMovePathGenerator.js";
import type { IParticleGravity } from "./IParticleGravity.js";
import type { IParticleSpin } from "./IParticleSpin.js";

/** Move options read by the movement plugin. */
export interface IMoveOptions {
  decay: number | { max: number; min: number };
  enable: boolean;
  gravity: {
    acceleration: number | { max: number; min: number };
    enable: boolean;
    inverse: boolean;
  };
  path: {
    clamp: boolean;
    delay: { value: number | { max: number; min: number } };
    enable: boolean;
    generator?: string;
    options: Record<string, unknown>;
  };
  size: boolean;
  spin: {
    acceleration: number | { max: number; min: number };
    enable: boolean;
    position?: ICoordinates;
  };
  vibrate: boolean;
  warp: boolean;
}

/** Particle z-index options read by the movement plugin. */
export interface IMoveZIndexOptions {
  velocityRate: number;
}

/** Structural particle contract required by movement and path generators. */
export interface MoveParticle {
  container: MoveContainer;
  destroyed: boolean;
  direction: number;
  gravity?: IParticleGravity;
  id: number;
  initialPosition: ICoordinates;
  lastPathTime: number;
  misplaced?: boolean;
  moveDecay?: number;
  options: { move: IMoveOptions; zIndex: IMoveZIndexOptions };
  pathDelay?: number;
  pathGenerator?: IMovePathGenerator;
  position: Vector;
  retina: {
    maxDistance: { horizontal?: number; vertical?: number };
    maxSpeed: number;
    moveDrift: number;
    moveSpeed: number;
    pixelRatio: number;
    reduceFactor: number;
    spinAcceleration?: number;
  };
  size: { max: number };
  spin?: IParticleSpin;
  velocity: Vector;
  zIndexFactor: number;
  getModifier(
    name: string,
  ): { enabled: boolean; speedFactor?: number } | undefined;
  getPosition(): ICoordinates3d;
  getRadius(): number;
}

/** Container contract required by the move plugin and path generators. */
export interface MoveContainer extends IPathGeneratorContainer {
  canvas: { size: { height: number; width: number } };
  destroyed: boolean;
  retina: { pixelRatio: number; reduceFactor: number };
}

/** Path generator initializer type. */
export type PathGeneratorInitializer = (
  container: MoveContainer,
) => Promise<IMovePathGenerator>;

/** Plugin manager capabilities used by the move plugin. */
export type MovePluginManager = IPluginManager & {
  addPathGenerator?: (
    name: string,
    generator: PathGeneratorInitializer,
  ) => void;
  initialized: boolean;
  initializers: {
    pathGenerators?: Map<string, PathGeneratorInitializer>;
  };
};

/** Engine with the move plugin manager extension. */
export type MoveEngine = Omit<IEngine, "pluginManager"> & {
  pluginManager: MovePluginManager;
};

/** Structural container plugin hooks implemented by the move plugin. */
export interface IMoveContainerPlugin {
  destroy(): void;
  isEnabled(particle: MoveParticle): boolean;
  particleCreated(particle: MoveParticle): void;
  particleDestroyed(particle: MoveParticle): void;
  particleUpdate(particle: MoveParticle, delta: IDelta): void;
  preInit(): Promise<void>;
  redrawInit(): Promise<void>;
  stop(): void;
  update(delta?: IDelta): void;
}

/** Structural plugin contract used when registering the move plugin. */
export interface IMovePlugin {
  readonly id: string;
  getPlugin(container: MoveContainer): Promise<IMoveContainerPlugin>;
  loadOptions(): void;
  needsPlugin(): boolean;
}
