import type { Engine } from "@tsparticles/engine/lazy";

const presetName = "meteors";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadMeteorsPreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    // The callback uses this live Engine instance, though register types it as IEngine.
    const [
        { loadBasic },
        { loadEmittersPluginSimple },
        { loadEmittersShapeSquare },
        { loadTrailEffect },
        { options },
      ] = await Promise.all([
        import("@tsparticles/basic/lazy"),
        import("@tsparticles/plugin-emitters/plugin/lazy"),
        import("@tsparticles/plugin-emitters-shape-square/lazy"),
        import("@tsparticles/effect-trail/lazy"),
        import("./options.js"),
      ]),
      loadEmittersCustom = async (eng: Engine): Promise<void> => {
        await loadEmittersPluginSimple(
          eng as unknown as Parameters<typeof loadEmittersPluginSimple>[0],
        );
        await loadEmittersShapeSquare(eng);
      };

    await Promise.all([
      loadBasic(e as Engine),
      loadEmittersCustom(e as Engine),
      loadTrailEffect(e as Engine),
    ]);

    e.pluginManager.addPreset(presetName, options);
  });
}
