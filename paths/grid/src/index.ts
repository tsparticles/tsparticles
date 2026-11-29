import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import { GridPathGenerator } from "./GridPathGenerator.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

export const gridPathName = "gridPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadGridPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(gridPathName, (container) => {
      return Promise.resolve(new GridPathGenerator(container));
    });
  });
}
