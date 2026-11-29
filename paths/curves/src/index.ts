import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import { CurvesPathGenerator } from "./CurvesPathGenerator.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

export const curvesPathName = "curvesPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadCurvesPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(curvesPathName, (container) => {
      return Promise.resolve(new CurvesPathGenerator(container));
    });
  });
}
