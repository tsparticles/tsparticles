import type { MoveEngine, PathGeneratorInitializer } from "./Types.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadMovePlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const moveEngine = e as MoveEngine,
      movePluginManager = moveEngine.pluginManager;

    movePluginManager.initializers.pathGenerators ??= new Map<
      string,
      PathGeneratorInitializer
    >();

    /**
     * addPathGenerator adds a named path generator to tsParticles, this can be called by options
     * @param name - the path generator name
     * @param generator - the path generator object
     */
    movePluginManager.addPathGenerator = (
      name: string,
      generator: PathGeneratorInitializer,
    ): void => {
      if (movePluginManager.initialized) {
        return;
      }

      movePluginManager.initializers.pathGenerators ??= new Map<
        string,
        PathGeneratorInitializer
      >();

      movePluginManager.initializers.pathGenerators.set(name, generator);
    };

    const { MovePlugin } = await import("./MovePlugin.js");

    moveEngine.pluginManager.addPlugin(
      new MovePlugin(moveEngine.pluginManager),
    );
  });
}

/**
 * @param e - The event object
 */
export function ensureBaseMoverLoaded(e: MoveEngine): void {
  if (!e.pluginManager.addPathGenerator) {
    throw new Error("tsParticles Base Mover is not loaded");
  }
}

export type * from "./IMovePathGenerator.js";
export type * from "./Types.js";
