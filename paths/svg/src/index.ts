import { type MoveEngine, ensureBaseMoverLoaded } from "@tsparticles/plugin-move";
import type { IEngine } from "@tsparticles/core";

import { SVGPathGenerator } from "./SVGPathGenerator.js";
import { registerSvgPathWorkerExtension } from "./worker.js";

declare const __VERSION__: string;

export const svgPathName = "svgPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSVGPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);
  registerSvgPathWorkerExtension(engine);

  await engine.pluginManager.register(e => {
    const moveEngine = e as MoveEngine;

    ensureBaseMoverLoaded(moveEngine);

    moveEngine.pluginManager.addPathGenerator?.(svgPathName, container => {
      return Promise.resolve(new SVGPathGenerator(container));
    });
  });
}
