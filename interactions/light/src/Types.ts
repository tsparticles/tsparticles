import type {
  InteractivityRuntimeContainer,
  InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import type {
  LightOptions,
  LightParticlesOptions,
} from "./Options/Classes/LightOptions.js";
import type { ILight } from "./Options/Interfaces/ILight.js";
import type { IOklcha } from "@tsparticles/core";
import type { Light } from "./Options/Classes/Light.js";

/** Light mode interface */
export interface ILightMode {
  light?: ILight;
}

/** Light mode options */
export interface LightMode {
  light?: Light;
}

/** Light container interface */
export type LightContainer = InteractivityRuntimeContainer & {
  actualOptions: LightOptions;
  canvas: {
    mouseLight?: { start?: IOklcha; stop?: IOklcha };
  };
};

/** Light particle interface */
export type LightParticle = InteractivityRuntimeParticle & {
  interactivity: {
    modes: ILightMode;
  };
  lightShadow?: IOklcha;
  options: LightParticlesOptions;
};
