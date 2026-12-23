import type { ICoordinates, IDimension } from "@tsparticles/core";
import type { IManualParticle } from "./Options/Interfaces/IManualParticle.js";
import type { ManualParticle } from "./Options/Classes/ManualParticle.js";

export interface IManualParticlesOptions {
  manualParticles?: IManualParticle[];
}

export interface ManualParticlesOptions {
  manualParticles?: ManualParticle[];
}

export interface ManualParticlesContainer {
  actualOptions: ManualParticlesOptions;
  canvas: { size: IDimension };
  particles: {
    addParticle(position?: ICoordinates, options?: object): unknown;
  };
}
