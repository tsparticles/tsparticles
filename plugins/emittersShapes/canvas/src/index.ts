import {
  type EmittersEngine,
  ensureEmittersPluginLoaded,
} from "@tsparticles/plugin-emitters";
import { EmittersCanvasShapeGenerator } from "./EmittersCanvasShapeGenerator.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadEmittersShapeCanvas(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const emittersEngine = e as EmittersEngine;

    ensureEmittersPluginLoaded(emittersEngine);

    emittersEngine.pluginManager.addEmitterShapeGenerator?.(
      "canvas",
      new EmittersCanvasShapeGenerator(),
    );
  });
}
