import type { IColorProvider, IOklcha } from "@tsparticles/core";
import type { ColorTransitions } from "./Options/Classes/ColorTransitions.js";
import type { IColorTransitions } from "./Options/Interfaces/IColorTransitions.js";

/** A single resolved color transition stop */
export interface IColorTransitionStopState {
  /** The resolved stop color */
  color: IOklcha;
  /** The stop position in the transition, between 0 and 1 */
  offset: number;
}

/** Particle lifetime color transition state for a single paint channel (fill or stroke) */
export interface IColorTransitionChannelState {
  /** The current interpolated channel color */
  readonly current: IOklcha | undefined;
  /**
   * The resolved channel stops, sorted by offset; channels without their own stops share the single
   * resolved shared stops array, so random stop colors resolve once for both fill and stroke
   */
  stops: IColorTransitionStopState[];
}

/** Particle lifetime color transition state */
export interface IParticleLifetimeColorTransitions {
  /** Custom transition duration in milliseconds, overriding the particle life duration */
  duration?: number;
  /** Whether the transition is enabled for the particle */
  enable: boolean;
  /** Fill channel state */
  fill?: IColorTransitionChannelState;
  /** Per-particle transition progress offset, used when sync is disabled */
  offset: number;
  /** Stroke channel state */
  stroke?: IColorTransitionChannelState;
  /** Elapsed standalone transition time in milliseconds */
  time: number;
}

/** Particle color transitions state */
export interface IParticleColorTransitions {
  /** Lifetime-based transitions */
  lifetime: IParticleLifetimeColorTransitions;
}

/** Minimal structural subset of the life updater particle state used by this updater */
export interface IParticleLifeState {
  /** Duration of each life cycle */
  duration: number;
  /** Current life time */
  time: number;
}

/** Color transitions particle extension type */
export interface ColorTransitionsParticle {
  /** The particle color transitions state */
  colorTransitions?: IParticleColorTransitions;
  destroyed: boolean;
  id: number;
  /** The particle life state, created by the life updater when loaded */
  life?: IParticleLifeState;
  /** Color transitions particles options */
  options: ColorTransitionsParticlesOptions & { reduceDuplicates: boolean };
  spawning: boolean;
  addModifier(modifier: {
    readonly enabled: boolean;
    readonly fillColor?: IOklcha;
    readonly id: string;
    readonly priority: number;
    readonly strokeColor?: IOklcha;
  }): void;
  removeModifier(id: string): void;
}

/** Color transitions particles options interface */
export interface IColorTransitionsParticlesOptions {
  /** Color transitions options */
  colorTransitions?: IColorTransitions;
}

/** Color transitions particles options */
export interface ColorTransitionsParticlesOptions {
  /** Color transitions options */
  colorTransitions?: ColorTransitions;
}

export interface ColorTransitionsContainer {
  engine: IColorProvider & {
    readonly pluginManager: { readonly initializers: { readonly updaters: ReadonlyMap<string, unknown> } };
    getLogger(): { warning(message: string): void };
    getRandom(): number;
  };
}
