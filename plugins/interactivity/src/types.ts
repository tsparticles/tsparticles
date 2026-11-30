import type {
  BaseRange,
  HdrMode,
  IColorProvider,
  ICoordinates,
  ICoordinates3d,
  IDelta,
  IDimension,
  IEngine,
  IOklcha,
  IParticleNumericValueAnimation,
  IParticlesOptions,
  IPluginManager,
  RecursivePartial,
  Vector,
  Vector3d,
} from "@tsparticles/core";
import type { IInteractivity } from "./Options/Interfaces/IInteractivity.js";
import type { IInteractor } from "./Interfaces/IInteractor.js";
import type { InteractionManager } from "./InteractionManager.js";
import type { Interactivity } from "./Options/Classes/Interactivity.js";

/** Options shape used by interactors when merging the engine's top-level options. */
export interface InteractivityOptions {
  interactivity?: Interactivity;
  pauseOnOutsideViewport?: boolean;
}

/** Partial source options accepted by the interactivity plugin. */
export interface IInteractivityOptions {
  interactivity?: RecursivePartial<IInteractivity>;
}

/** Minimal particle contract used by the interaction lifecycle. */
export interface InteractivityParticle {
  interactivity?: Interactivity;
  options: {
    interactivity?: RecursivePartial<IInteractivity>;
  };
}

/** Runtime particle capabilities shared by external interactions. */
export interface InteractivityRuntimeParticle extends InteractivityParticle {
  container: { engine: IColorProvider };
  destroyed: boolean;
  initialPosition: Vector3d;
  initialVelocity: Vector;
  misplaced: boolean;
  offset: Vector;
  opacity?: IParticleNumericValueAnimation;
  options: IParticlesOptions & {
    interactivity?: RecursivePartial<IInteractivity>;
  };
  position: Vector3d;
  retina: {
    linksWidth?: number;
  };
  sides: number;
  size: IParticleNumericValueAnimation;
  velocity: Vector;
  addModifier(modifier: InteractivityParticleModifier): void;
  destroy(override?: boolean): void;
  getAngle(): number;
  getFillColor(): IOklcha | undefined;
  getMass(): number;
  getModifier(id: string): InteractivityParticleModifier | undefined;
  getPosition(): ICoordinates3d;
  getRadius(): number;
  getStrokeColor(): IOklcha | undefined;
  removeModifier(id: string): void;
}

/** Modifier capabilities consumed by the slow interaction. */
export interface InteractivityParticleModifier {
  readonly enabled: boolean;
  readonly id: string;
  readonly priority: number;
  readonly speedFactor?: number;
}

/** Particle options consumed by registered interactors. */
export type IInteractivityParticlesOptions =
  RecursivePartial<IParticlesOptions> & {
    interactivity?: RecursivePartial<IInteractivity>;
  };

/** Loaded particle options consumed by registered interactors. */
export interface InteractivityParticlesOptions extends IParticlesOptions {
  interactivity?: RecursivePartial<IInteractivity>;
}

/** Minimal container plugin lifecycle hooks used by interactivity. */
export interface InteractivityContainerPlugin {
  clickPositionValid?: (position: ICoordinates) => boolean;
}

/** Plugin lifecycle contract installed in the engine's plugin registry. */
export interface InteractivityPluginContract {
  readonly id: string;
  getPlugin(
    container: InteractivityContainer,
  ): Promise<InteractivityContainerPluginInstance>;
  loadOptions(
    container: InteractivityContainer,
    options: InteractivityOptions,
    source?: RecursivePartial<IInteractivityOptions>,
  ): void;
  loadParticlesOptions?(
    container: InteractivityContainer,
    options: InteractivityParticlesOptions,
    source?: RecursivePartial<IInteractivityParticlesOptions>,
  ): void;
  needsPlugin(options?: RecursivePartial<IInteractivityOptions>): boolean;
}

/** Container plugin lifecycle hooks implemented by this package. */
export interface InteractivityContainerPluginInstance {
  destroy?(): void;
  particleCreated?(particle: InteractivityParticle): void;
  particleReset?(particle: InteractivityParticle): void;
  postParticleUpdate?(particle: InteractivityParticle, delta: IDelta): void;
  postUpdate?(delta: IDelta): void;
  preInit?(): Promise<void>;
  redrawInit?(): Promise<void>;
  start?(): Promise<void>;
  stop?(): void;
}

/** Runtime container capabilities used by the interaction manager. */
export interface InteractivityContainer {
  actualOptions: InteractivityOptions;
  addClickHandler?: (
    callback: (evt: Event, particles?: InteractivityParticle[]) => void,
  ) => void;
  canvas: {
    domElement?: HTMLCanvasElement;
    setPointerEvents(value: string): void;
  };
  destroyed: boolean;
  interactionManager?: InteractionManager;
  particles: {
    grid: {
      cellSize: number;
      queryCircle(
        position: ICoordinates,
        radius: number,
      ): InteractivityParticle[];
    };
  };
  plugins: readonly InteractivityContainerPlugin[];
  retina: { pixelRatio: number };
  pause(): void;
  play(): void;
}

/** Runtime container capabilities shared by external interactions. */
export interface InteractivityRuntimeContainer extends InteractivityContainer {
  animationStatus: boolean;
  canvas: InteractivityContainer["canvas"] & {
    render: {
      draw(
        callback: (context: OffscreenCanvasRenderingContext2D) => void,
      ): void;
    };
    size: IDimension;
  };
  engine: IColorProvider;
  hdr: boolean;
  hdrMode: HdrMode;
  outputColorSpace: PredefinedColorSpace;
  particles: Omit<InteractivityContainer["particles"], "grid"> & {
    array: InteractivityRuntimeParticle[];
    count: number;
    grid: Omit<
      InteractivityContainer["particles"]["grid"],
      "query" | "queryCircle"
    > & {
      query(
        range: BaseRange,
        check?: (particle: InteractivityRuntimeParticle) => boolean,
        out?: InteractivityRuntimeParticle[],
      ): InteractivityRuntimeParticle[];
      queryCircle(
        position: ICoordinates,
        radius: number,
        check?: (particle: InteractivityRuntimeParticle) => boolean,
        out?: InteractivityRuntimeParticle[],
      ): InteractivityRuntimeParticle[];
    };
    addParticle(
      position: ICoordinates,
      options: RecursivePartial<InteractivityParticlesOptions>,
    ): InteractivityRuntimeParticle | undefined;
    filter(
      predicate: (particle: InteractivityRuntimeParticle) => boolean,
    ): InteractivityRuntimeParticle[];
    get(index: number): InteractivityRuntimeParticle | undefined;
    push(
      quantity: number,
      position?: ICoordinates,
      options?: RecursivePartial<InteractivityParticlesOptions>,
      group?: string,
    ): void;
  };
  peakNits: number;
  retina: InteractivityContainer["retina"] & {
    attractModeDistance?: number;
    bounceModeDistance?: number;
    bubbleModeDistance?: number;
    bubbleModeSize?: number;
    connectModeDistance?: number;
    connectModeRadius?: number;
    destroyModeDistance?: number;
    grabModeDistance?: number;
    reduceFactor: number;
    repulseModeDistance?: number;
    slowModeRadius?: number;
  };
}

/** Interactor initializer used by the engine's shared initializer registry. */
export type InteractorInitializer = (
  container: InteractivityRuntimeContainer,
) => Promise<IInteractor>;

/** Plugin-manager extensions installed by this package. */
export interface InteractivityPluginManager extends IPluginManager {
  addInteractor?: (
    name: string,
    interactorInitializer: InteractorInitializer,
  ) => void;
  initialized?: boolean;
  initializers: { interactors?: Map<string, InteractorInitializer> };
  setOnClickHandler?: (
    callback: (e: Event, particles?: InteractivityParticle[]) => void,
  ) => void;
}

/** Engine capabilities used by the interactivity loader. */
export type InteractivityEngine = IEngine & {
  items: InteractivityContainer[];
  pluginManager: InteractivityPluginManager;
};

/** Compatibility alias for callers that previously used the engine particle type. */
export type Particle = InteractivityParticle;

/** Shared delta type for interactor callbacks. */
export type InteractivityDelta = IDelta;
