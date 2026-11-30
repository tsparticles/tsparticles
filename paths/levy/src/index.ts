import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import type { IEngine } from "@tsparticles/core";
import { LevyPathGenerator } from "./LevyPathGenerator.js";

declare const __VERSION__: string;

export const levyPathName = "levyPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadLevyPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(levyPathName, (container) => {
      return Promise.resolve(new LevyPathGenerator(container));
    });
  });
}
