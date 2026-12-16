import type {
  HdrMode,
  IAnimationParticle,
  IColorProvider,
  IDelta,
  IParticleNumericValueAnimation,
  IParticleOklchAnimation,
  SingleOrMultiple,
} from "@tsparticles/core";
import type { AnimatableGradient } from "./Options/Classes/AnimatableGradient.js";
import type { GradientType } from "./Enums/GradientType.js";
import type { IAnimatableGradient } from "./Options/Interfaces/IAnimatableGradient.js";

/** Particle gradient color animation interface */
export interface IParticleGradientColorAnimation {
  /** Opacity animation */
  opacity?: IParticleNumericValueAnimation;
  /** Color stop position */
  stop: number;
  /** OKLCH animation values */
  value: IParticleOklchAnimation;
}

/** Particle gradient animation interface */
export interface IParticleGradientAnimation {
  /** Angle animation */
  angle: IParticleNumericValueAnimation;
  /** Gradient colors */
  colors: IParticleGradientColorAnimation[];
  /** Gradient type */
  type: GradientType;
}

/** Gradient particle extension type */
export interface GradientParticle extends IAnimationParticle {
  container: GradientContainer;
  destroyed: boolean;
  /**
   * Gets the particle gradient options
   */
  gradient?: IParticleGradientAnimation;
  id: number;
  options: GradientParticlesOptions;
  spawning: boolean;
}

export interface GradientContainer {
  engine: IColorProvider & { getRandom(): number };
  hdr: boolean;
  hdrMode: HdrMode;
  outputColorSpace: "srgb" | "display-p3";
  peakNits: number;
  retina: { reduceFactor: number };
}

export interface IGradientParticlesOptions {
  gradient?: SingleOrMultiple<IAnimatableGradient>;
}

export interface GradientParticlesOptions {
  gradient?: SingleOrMultiple<AnimatableGradient>;
  reduceDuplicates: boolean;
}

export interface IGradientUpdater {
  init(particle: GradientParticle): void;
  isEnabled(particle: GradientParticle): boolean;
  update(particle: GradientParticle, delta: IDelta): void;
}
