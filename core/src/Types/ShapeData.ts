import type { IParticlesOptions } from "../Options/Interfaces/Particles/IParticlesOptions.js";
import type { IShapeValues } from "../Interfaces/IShapeValues.js";
import type { RecursivePartial } from "./RecursivePartial.js";
import type { SingleOrMultiple } from "./SingleOrMultiple.js";

/** Shape name to its particle-option schema. */
export type ShapeData = Record<
  string,
  SingleOrMultiple<IShapeValues<RecursivePartial<IParticlesOptions>>>
>;
