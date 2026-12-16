import type {
  ICoordinates,
  IDelta,
  IDimension,
  IEngine,
  IOklcha,
  IParticleOptionsLoader,
  RecursivePartial,
} from "@tsparticles/core";
import type { Destroy } from "./Options/Classes/Destroy.js";
import type { IDestroy } from "./Options/Interfaces/IDestroy.js";
import type { ISplitParticlesOptions } from "./Options/Interfaces/ISplit.js";

/** Destroy particles options interface */
export interface IDestroyParticlesOptions {
  [name: string]: unknown;
  destroy?: IDestroy;
}

/** Destroy particles options */
export interface DestroyParticlesOptions {
  [name: string]: unknown;
  destroy?: Destroy;
}

export interface IBounds {
  bottom?: number;
  left?: number;
  right?: number;
  top?: number;
}

export interface DestroyEngine extends IEngine, IParticleOptionsLoader {
  getRandom(): number;
  getRandomFn(): () => number;
}

export interface DestroyContainer {
  canvas: { size: IDimension };
  engine: DestroyEngine;
  particles: {
    addParticle(
      position: ICoordinates,
      options: unknown,
      group?: string,
      initializer?: (particle: DestroyParticle) => boolean,
    ): DestroyParticle | undefined;
  };
}

export interface DestroySplitParticlesOptions {
  [name: string]: unknown;
  move: { load(data: unknown): void };
  paint: NonNullable<ISplitParticlesOptions["paint"]>;
  size?: unknown;
  load(data?: unknown): void;
}

/** Destroy particle extension type */
export interface DestroyParticle {
  container: DestroyContainer;
  /** Destroy bounds */
  destroyBounds?: Partial<IBounds>;
  destroyed: boolean;
  /** Explosion state */
  exploding?: {
    /** Initial fill opacity */
    initialFillOpacity: number;
    /** Initial size */
    initialSize: number;
    /** Initial stroke opacity */
    initialStrokeOpacity: number;
    /** Maximum size */
    maxSize: number;
    /** Explosion progress */
    progress: number;
    /** Explosion speed */
    speed: number;
  };
  fillOpacity: number;
  group?: string;
  /** Destroy particles options */
  options: DestroyParticlesOptions;
  position: ICoordinates;
  size: { max?: number; value: number };
  /**
   * Sets the count of particles created when destroyed with split mode
   */
  splitCount?: number;
  strokeOpacity: number;
  unbreakable: boolean;
  /** Timestamp until the particle becomes breakable */
  unbreakableUntil?: number;
  velocity: { length: number };
  destroy(override?: boolean): void;
  getFillColor(): IOklcha | undefined;
  getOpacity(): { fillOpacity: number; strokeOpacity: number };
  getPosition(): ICoordinates;
  getStrokeColor(): IOklcha | undefined;
}

export interface IDestroyUpdater {
  init(particle: DestroyParticle): void;
  isEnabled(particle: DestroyParticle): boolean;
  loadOptions(
    options: DestroyParticlesOptions,
    ...sources: (RecursivePartial<IDestroyParticlesOptions> | undefined)[]
  ): void;
  particleDestroyed(particle: DestroyParticle, override?: boolean): void;
  update(particle: DestroyParticle, delta: IDelta): void;
}
