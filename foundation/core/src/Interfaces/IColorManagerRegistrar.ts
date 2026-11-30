import type { IColorManager } from "./IColorManager.js";

/** Engine capability for registering a color manager during plugin loading. */
export interface IColorManagerRegistrar {
  /** Registers a color manager under its name. */
  addColorManager(name: string, manager: IColorManager): void;
}
