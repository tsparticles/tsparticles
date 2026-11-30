import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import type { IEngine } from "@tsparticles/core";
import type { INoiseFieldContainer } from "@tsparticles/noise-field";
import { SimplexNoiseGenerator } from "./SimplexNoiseGenerator.js";

declare const __VERSION__: string;

export const simplexNoisePathName = "simplexNoise";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSimplexNoisePath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      simplexNoisePathName,
      (container) => {
        return Promise.resolve(
          new SimplexNoiseGenerator(
            container as INoiseFieldContainer & typeof container,
          ),
        );
      },
    );
  });
}
