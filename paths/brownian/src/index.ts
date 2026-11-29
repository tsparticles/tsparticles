import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import { BrownianPathGenerator } from "./BrownianPathGenerator.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

export const brownianPathName = "brownianPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadBrownianPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      brownianPathName,
      (container) => {
        return Promise.resolve(new BrownianPathGenerator(container));
      },
    );
  });
}
