import {
  type MoveEngine,
  ensureBaseMoverLoaded,
} from "@tsparticles/plugin-move";
import type { IEngine } from "@tsparticles/core";
import { ZigZagPathGenerator } from "./ZigZagPathGenerator.js";

declare const __VERSION__: string;

export const zigZagPathName = "zigZagPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadZigZagPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(zigZagPathName, (container) => {
      return Promise.resolve(new ZigZagPathGenerator(container));
    });
  });
}
