import type { IEngine } from "@tsparticles/core";
import type { MoveEngine } from "@tsparticles/plugin-move/lazy";

declare const __VERSION__: string;

export const levyPathName = "levyPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadLevyPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const moveEngine = e as MoveEngine,
      { ensureBaseMoverLoaded } = await import("@tsparticles/plugin-move/lazy");

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      levyPathName,
      async (container) => {
        const { LevyPathGenerator } = await import("./LevyPathGenerator.js");

        return new LevyPathGenerator(container);
      },
    );
  });
}
