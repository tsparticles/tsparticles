import {
  type EmittersEngine,
  ensureEmittersPluginLoaded,
} from "@tsparticles/plugin-emitters";
import { EmittersSquareShapeGenerator } from "./EmittersSquareShapeGenerator.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadEmittersShapeSquare(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const emittersEngine = e as EmittersEngine;

    ensureEmittersPluginLoaded(emittersEngine);

    emittersEngine.pluginManager.addEmitterShapeGenerator?.(
      "square",
      new EmittersSquareShapeGenerator(),
    );
  });
}
