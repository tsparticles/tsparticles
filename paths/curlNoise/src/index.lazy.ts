import type { IEngine } from "@tsparticles/core";
import type { MoveEngine } from "@tsparticles/plugin-move/lazy";

declare const __VERSION__: string;

export const curlNoisePathName = "curlNoise";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadCurlNoisePath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const moveEngine = e as MoveEngine,
      { ensureBaseMoverLoaded } = await import("@tsparticles/plugin-move/lazy");

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      curlNoisePathName,
      async (container) => {
        const { CurlNoiseGenerator } = await import("./CurlNoiseGenerator.js");

        return new CurlNoiseGenerator(container);
      },
    );
  });
}
