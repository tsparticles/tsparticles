import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import { BranchesPathGenerator } from "./BranchesPathGenerator.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

export const branchingPathName = "branchesPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadBranchesPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(
      branchingPathName,
      (container) => {
        return Promise.resolve(new BranchesPathGenerator(container));
      },
    );
  });
}
