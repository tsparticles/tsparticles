import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import type { IEngine } from "@tsparticles/core";
import type { INoiseFieldContainer } from "@tsparticles/noise-field";
import { PerlinNoiseGenerator } from "./PerlinNoiseGenerator.js";

declare const __VERSION__: string;

export const perlinNoisePathName = "perlinNoise";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadPerlinNoisePath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      perlinNoisePathName,
      (container) => {
        return Promise.resolve(
          new PerlinNoiseGenerator(
            container as INoiseFieldContainer & typeof container,
          ),
        );
      },
    );
  });
}
