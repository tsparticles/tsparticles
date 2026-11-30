import type { Blend } from "./Options/Classes/Blend.js";
import type { IBlend } from "./Options/Interfaces/IBlend.js";

/** Blend particles option interface. */
export interface IBlendParticlesOptions {
  blend?: IBlend;
}

/** Blend particles options class shape. */
export interface BlendParticlesOptions {
  blend?: Blend;
}

type IBlendParticleGroup = IBlendParticlesOptions;
type BlendParticleGroup = BlendParticlesOptions;
interface IBlendEmitter {
  particles?: IBlendParticlesOptions | IBlendParticlesOptions[];
}
interface BlendEmitter {
  particles?: BlendParticlesOptions | BlendParticlesOptions[];
}

/** Blend plugin option interface, containing only the shared settings it reads. */
export interface IBlendOptions {
  blend?: IBlend;
  emitters?: IBlendEmitter | IBlendEmitter[];
  particles?: IBlendParticlesOptions & {
    groups?: Record<string, IBlendParticleGroup>;
  };
}

/** Blend plugin options class shape. */
export interface BlendOptions {
  blend?: Blend;
  emitters?: BlendEmitter | BlendEmitter[];
  particles: BlendParticlesOptions & {
    groups?: Record<string, BlendParticleGroup>;
  };
}

/** Container data used by the blend plugin. */
export interface BlendContainer {
  actualOptions: BlendOptions;
}

/** Particle data used by the blend drawing hooks. */
export interface BlendParticle {
  options: BlendParticlesOptions;
  originalBlendMode?: GlobalCompositeOperation;
}

/** The drawing hooks implemented by the blend plugin instance. */
export interface BlendContainerPlugin {
  readonly layer: number;
  drawParticleCleanup(
    context: OffscreenCanvasRenderingContext2D,
    particle: BlendParticle,
  ): void;
  drawParticleSetup(
    context: OffscreenCanvasRenderingContext2D,
    particle: BlendParticle,
  ): void;
  drawSettingsCleanup(context: OffscreenCanvasRenderingContext2D): void;
  drawSettingsSetup(context: OffscreenCanvasRenderingContext2D): void;
}
