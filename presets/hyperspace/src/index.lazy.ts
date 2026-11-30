import type { Engine } from "@tsparticles/engine/lazy";

const presetName = "hyperspace";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadHyperspacePreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    // The callback uses this live Engine instance, though register types it as IEngine.
    const [
      { loadBasic },
      { loadEmittersPluginSimple },
      { loadEmittersShapeSquare },
      { loadTrailPlugin },
      { loadLifeUpdater },
      { options },
    ] = await Promise.all([
      import("@tsparticles/basic/lazy"),
      import("@tsparticles/plugin-emitters/plugin/lazy"),
      import("@tsparticles/plugin-emitters-shape-square/lazy"),
      import("@tsparticles/plugin-trail/lazy"),
      import("@tsparticles/updater-life/lazy"),
      import("./options.js"),
    ]);

    await Promise.all([
      loadBasic(e as Engine),
      (async (): Promise<void> => {
        await loadEmittersPluginSimple(
          e as unknown as Parameters<typeof loadEmittersPluginSimple>[0],
        );

        await loadEmittersShapeSquare(e);
      })(),
      loadTrailPlugin(e as Engine),
      loadLifeUpdater(e as Engine),
    ]);

    e.pluginManager.addPreset(presetName, options);
  });
}
