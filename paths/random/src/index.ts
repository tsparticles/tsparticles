import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import type { IEngine } from "@tsparticles/core";
import { RandomPathGenerator } from "./RandomPathGenerator.js";

declare const __VERSION__: string;

export const randomPathName = "randomPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadRandomPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(randomPathName, () => {
      return Promise.resolve(new RandomPathGenerator());
    });
  });
}
