import type { IOptions } from "../Options/Interfaces/IOptions.js";
import type { RecursivePartial } from "./RecursivePartial.js";

/** User-provided options accepted by the engine's configuration loader. */
export type ISourceOptions = RecursivePartial<IOptions>;
