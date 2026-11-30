import type {
  HdrMode,
  IColorProvider,
  ICoordinates,
  IDimension,
  IEngine,
  RecursivePartial,
} from "@tsparticles/core";
import type { AbsorberInstance } from "./AbsorberInstance.js";
import type { AbsorberOptions } from "./types.js";
import type { IAbsorber } from "./Options/Interfaces/IAbsorber.js";
import type { InteractivityContainer } from "@tsparticles/plugin-interactivity";

export type AbsorberEngine = IEngine &
  IColorProvider & {
    getRandom: () => number;
  };

export interface AbsorberContainer extends InteractivityContainer {
  actualOptions: AbsorberOptions;
  addAbsorber?: (
    options: RecursivePartial<IAbsorber>,
    position?: ICoordinates,
  ) => Promise<AbsorberInstance | undefined>;
  addAbsorbers?: (
    absorbers: {
      options: RecursivePartial<IAbsorber>;
      position?: ICoordinates;
    }[],
  ) => Promise<AbsorberInstance[]>;
  canvas: InteractivityContainer["canvas"] & { size: IDimension };
  engine: AbsorberEngine;
  getAbsorber?: (idxOrName?: number | string) => AbsorberInstance | undefined;
  hdr: boolean;
  hdrMode: HdrMode;
  outputColorSpace: PredefinedColorSpace;
  particles: InteractivityContainer["particles"] & {
    addParticle: (
      position: ICoordinates,
      options: { size: { value: number } },
    ) => unknown;
  };
  peakNits: number;
  retina: { pixelRatio: number; reduceFactor: number };
}
