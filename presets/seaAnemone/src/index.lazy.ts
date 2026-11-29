import type { Engine } from "@tsparticles/engine/lazy";

const presetName = "seaAnemone";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSeaAnemonePreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    // The callback uses this live Engine instance, though register types it as IEngine.
    const [
      { loadBasic },
      { loadEmittersPluginSimple },
      { loadTrailPlugin },
      { loadCurvesPath },
      { options },
    ] = await Promise.all([
      import("@tsparticles/basic/lazy"),
      import("@tsparticles/plugin-emitters/plugin/lazy"),
      import("@tsparticles/plugin-trail/lazy"),
      import("@tsparticles/path-curves/lazy"),
      import("./options.js"),
    ]);

    await Promise.all([
      (async (): Promise<void> => {
        await loadBasic(e as Engine);

        await loadCurvesPath(e);
      })(),
      loadEmittersPluginSimple(
        e as unknown as Parameters<typeof loadEmittersPluginSimple>[0],
      ),
      loadTrailPlugin(e as Engine),
    ]);

    e.pluginManager.addPreset(presetName, options);
  });
}
