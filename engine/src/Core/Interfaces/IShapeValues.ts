import type { IShapeValues as ICoreShapeValues } from "@tsparticles/core";
import type { IParticlesOptions } from "../../Options/Interfaces/Particles/IParticlesOptions.js";
import type { RecursivePartial } from "../../Types/RecursivePartial.js";

/** Shape values interface for custom particle shapes */
export interface IShapeValues extends ICoreShapeValues<
  RecursivePartial<IParticlesOptions>
> {}
