import type {
  HdrMode,
  IColorProvider,
  ICoordinates,
  IDimension,
  RecursivePartial,
} from "@tsparticles/core";
import type { EmitterInstance } from "./EmitterInstance.js";
import type { EmitterOptions } from "./types.js";
import type { IEmitter } from "./Options/Interfaces/IEmitter.js";
import type { InteractivityContainer } from "@tsparticles/plugin-interactivity";

export type EmitterContainer = InteractivityContainer & {
  actualOptions: EmitterOptions;
  addEmitter?: (
    options: RecursivePartial<IEmitter>,
    position?: ICoordinates,
  ) => Promise<EmitterInstance | undefined>;
  addEmitters?: (
    emitters: {
      options: RecursivePartial<IEmitter>;
      position?: ICoordinates;
    }[],
  ) => Promise<EmitterInstance[]>;
  canvas: InteractivityContainer["canvas"] & {
    render: { settings: CanvasRenderingContext2DSettings };
    size: IDimension;
  };
  engine: IColorProvider & { getRandom(): number; getRandomFn(): () => number };
  fpsLimit: number;
  getEmitter?: (idxOrName?: number | string) => EmitterInstance | undefined;
  hdr: boolean;
  hdrMode?: HdrMode;
  outputColorSpace: PredefinedColorSpace;
  particles: InteractivityContainer["particles"] & {
    addParticle(position: ICoordinates, options?: object): void;
  };
  pauseEmitter?: (idxOrName?: number | string) => void;
  peakNits?: number;
  playEmitter?: (idxOrName?: number | string) => void;
  removeEmitter?: (idxOrName?: number | string) => void;
  retina: InteractivityContainer["retina"] & { reduceFactor: number };
  dispatchEvent(event: string, data?: object): void;
};
