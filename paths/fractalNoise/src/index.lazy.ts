import type { IEngine } from "@tsparticles/core";
import type { INoiseFieldContainer } from "@tsparticles/noise-field";
import type { MoveEngine } from "@tsparticles/plugin-move/lazy";

declare const __VERSION__: string;

export const fractalNoisePathName = "fractalNoise";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadFractalNoisePath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const moveEngine = e as MoveEngine,
      { ensureBaseMoverLoaded } = await import("@tsparticles/plugin-move/lazy");

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      fractalNoisePathName,
      async (container) => {
        const { FractalNoiseGenerator } =
          await import("./FractalNoiseGenerator.js");

        return new FractalNoiseGenerator(
          container as INoiseFieldContainer & typeof container,
        );
      },
    );
  });
}
