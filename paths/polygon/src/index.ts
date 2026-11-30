import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import type { IEngine } from "@tsparticles/core";

import { PolygonPathGenerator } from "./PolygonPathGenerator.js";

declare const __VERSION__: string;

export const polygonPathName = "polygonPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadPolygonPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      polygonPathName,
      (container) => {
        return Promise.resolve(new PolygonPathGenerator(container));
      },
    );
  });
}
