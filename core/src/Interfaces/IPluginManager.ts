import type { EasingFunction } from "../Types/EasingFunction.js";
import type { IEffectDrawer } from "./IEffectDrawer.js";
import type { IEnginePluginLoader } from "./IEnginePluginLoader.js";
import type { IPalette } from "./IPalette.js";
import type { IShapeDrawer } from "./IShapeDrawer.js";
import type { ISourceOptions } from "../Types/ISourceOptions.js";

/** Extension registration capabilities exposed by an engine. */
export interface IPluginManager {
  /** Adds a reusable option configuration to the engine. */
  addConfig(config: ISourceOptions): void;
  /** Adds an easing function to the engine. */
  addEasing(name: string, easing: EasingFunction): void;
  /** Registers an effect drawer. */
  addEffect(
    effect: string,
    drawer: (container: unknown) => Promise<IEffectDrawer>,
  ): void;
  /** Adds a palette to the engine. */
  addPalette(name: string, palette: IPalette): void;
  /** Registers a particle updater. The engine supplies its concrete container at runtime. */
  addParticleUpdater(
    name: string,
    updater: (container: unknown) => Promise<unknown>,
  ): void;
  /** Registers a container plugin. */
  addPlugin(plugin: { readonly id: string }): void;
  /** Adds reusable preset options to the engine. */
  addPreset(
    preset: string,
    options: Readonly<ISourceOptions>,
    override?: boolean,
  ): void;
  /** Registers a shape drawer for future particles. */
  addShape(
    shapes: string[],
    drawer: (container: unknown) => Promise<IShapeDrawer>,
  ): void;
  /** Gets an easing function by name, returning an identity easing if absent. */
  getEasing(name: string): EasingFunction;
  /** Registers extension loaders before engine initialization. */
  register(...loaders: IEnginePluginLoader[]): Promise<void>;
}
