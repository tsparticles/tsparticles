import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import type { IEngine } from "@tsparticles/core";
import { SpiralPathGenerator } from "./SpiralPathGenerator.js";

declare const __VERSION__: string;

export const spiralPathName = "spiralPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSpiralPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(spiralPathName, (container) => {
      return Promise.resolve(new SpiralPathGenerator(container));
    });
  });
}
