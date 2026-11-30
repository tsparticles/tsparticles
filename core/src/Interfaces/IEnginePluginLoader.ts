import type { IEngine } from "./IEngine.js";

/** Loader that registers an extension with the engine. */
export type IEnginePluginLoader =
  | ((engine: IEngine) => Promise<void>)
  | ((engine: IEngine) => void)
  | (() => Promise<void>)
  | (() => void);
