import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import { FractalNoiseGenerator } from "./FractalNoiseGenerator.js";
import type { IEngine } from "@tsparticles/core";
import type { INoiseFieldContainer } from "@tsparticles/noise-field";

declare const __VERSION__: string;

export const fractalNoisePathName = "fractalNoise";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadFractalNoisePath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      fractalNoisePathName,
      (container) => {
        return Promise.resolve(
          new FractalNoiseGenerator(
            container as INoiseFieldContainer & typeof container,
          ),
        );
      },
    );
  });
}
