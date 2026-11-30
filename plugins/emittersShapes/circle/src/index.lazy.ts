import type { EmittersEngine } from "@tsparticles/plugin-emitters/lazy";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadEmittersShapeCircle(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const emittersEngine = e as EmittersEngine,
      { ensureEmittersPluginLoaded } =
        await import("@tsparticles/plugin-emitters/lazy");

    ensureEmittersPluginLoaded(emittersEngine);

    const { EmittersCircleShapeGenerator } =
      await import("./EmittersCircleShapeGenerator.js");

    emittersEngine.pluginManager.addEmitterShapeGenerator?.(
      "circle",
      new EmittersCircleShapeGenerator(),
    );
  });
}
