import type {
  HdrMode,
  IEngine,
  IOklcha,
  RecursivePartial,
} from "@tsparticles/core";
import type { IImage, IParticleImage } from "./Utils.js";
import type { IPreload } from "./Options/Interfaces/IPreload.js";
import type { Preload } from "./Options/Classes/Preload.js";

export interface ILogger {
  error(message: string, error?: unknown): void;
}

export interface ImageContainer {
  actualOptions: PreloadOptions;
  destroyed: boolean;
  engine: ImageEngine;
  hdr: boolean;
  hdrMode: HdrMode;
  outputColorSpace: PredefinedColorSpace;
  peakNits: number;
}

export type ImageEngine = IEngine & {
  getImages?: (container: ImageContainer) => IImage[];

  getLogger: () => ILogger;

  images?: Map<ImageContainer, IImage[]>;

  loadImage?: (container: ImageContainer, data: IPreload) => Promise<void>;
};

export interface IPreloadOptions {
  preload: IPreload[];
}

export interface PreloadOptions {
  preload?: Preload[];
}

export interface ImageParticle {
  container: ImageContainer;
  destroyed: boolean;
  getFillColor: () => IOklcha | undefined;
  id: number;
  image?: IParticleImage;
  opacity?: { value: number };
  shape?: string;
  shapeClose?: boolean;
  shapeData?: unknown;
}

export interface IImageContainerPlugin {
  destroy?: () => void;
}

export interface IImagePlugin {
  readonly id: string;
  getPlugin(container: ImageContainer): Promise<IImageContainerPlugin>;
  loadOptions(
    container: ImageContainer,
    options: PreloadOptions,
    source?: RecursivePartial<IPreloadOptions>,
  ): void;
  needsPlugin(): boolean;
}
