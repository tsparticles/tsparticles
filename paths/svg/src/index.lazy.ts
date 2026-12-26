import type { Engine } from "@tsparticles/engine";
import type { IEngine } from "@tsparticles/core";
import type { MoveEngine } from "@tsparticles/plugin-move/lazy";

declare const __VERSION__: string;

export const svgPathName = "svgPathGenerator";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSVGPath(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async e => {
    const [moveUtils, workerUtils] = await Promise.all([
        import("@tsparticles/plugin-move/lazy"),
        import("./worker.js"),
      ]),
      moveEngine = e as MoveEngine;

    moveUtils.ensureBaseMoverLoaded(moveEngine);
    workerUtils.registerSvgPathWorkerExtension(e as Engine);

    moveEngine.pluginManager.addPathGenerator?.(svgPathName, async container => {
      const { SVGPathGenerator } = await import("./SVGPathGenerator.js");

      return new SVGPathGenerator(container);
    });
  });
}
