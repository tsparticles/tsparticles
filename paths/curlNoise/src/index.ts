import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import { CurlNoiseGenerator } from "./CurlNoiseGenerator.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

export const curlNoisePathName = "curlNoise";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadCurlNoisePath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      curlNoisePathName,
      (container) => {
        return Promise.resolve(new CurlNoiseGenerator(container));
      },
    );
  });
}
