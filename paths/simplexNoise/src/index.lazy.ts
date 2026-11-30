import type { IEngine } from "@tsparticles/core";
import type { INoiseFieldContainer } from "@tsparticles/noise-field";
import type { MoveEngine } from "@tsparticles/plugin-move/lazy";

declare const __VERSION__: string;

export const simplexNoisePathName = "simplexNoise";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSimplexNoisePath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const moveEngine = e as MoveEngine,
      { ensureBaseMoverLoaded } = await import("@tsparticles/plugin-move/lazy");

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      simplexNoisePathName,
      async (container) => {
        const { SimplexNoiseGenerator } =
          await import("./SimplexNoiseGenerator.js");

        return new SimplexNoiseGenerator(
          container as INoiseFieldContainer & typeof container,
        );
      },
    );
  });
}
