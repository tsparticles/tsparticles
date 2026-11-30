import type { IPluginManager } from "./IPluginManager.js";

/** Structural engine contract used by extension packages. */
export interface IEngine {
  /** Engine-owned extension registry. */
  readonly pluginManager: IPluginManager;

  /** Checks that a plugin targets a compatible engine version. */
  checkVersion(pluginVersion: string): void;
}
