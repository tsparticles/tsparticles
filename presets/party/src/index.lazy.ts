import type { Engine } from "@tsparticles/engine/lazy";

const presetName = "party";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadPartyPreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    // The callback uses this live Engine instance, though register types it as IEngine.
    const [
        { loadBasic },
        { loadConfettiPalette },
        { loadEmittersPluginSimple },
        { loadEmittersShapeSquare },
        { loadPolygonShape },
        { loadRibbonShape },
        { loadSquareShape },
        { loadRollUpdater },
        { loadRotateUpdater },
        { loadTiltUpdater },
        { loadWobbleUpdater },
        { options },
      ] = await Promise.all([
        import("@tsparticles/basic/lazy"),
        import("@tsparticles/palette-confetti/lazy"),
        import("@tsparticles/plugin-emitters/plugin/lazy"),
        import("@tsparticles/plugin-emitters-shape-square/lazy"),
        import("@tsparticles/shape-polygon/lazy"),
        import("@tsparticles/shape-ribbon/lazy"),
        import("@tsparticles/shape-square/lazy"),
        import("@tsparticles/updater-roll/lazy"),
        import("@tsparticles/updater-rotate/lazy"),
        import("@tsparticles/updater-tilt/lazy"),
        import("@tsparticles/updater-wobble/lazy"),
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
      loadConfettiPalette(e as Engine),
      loadEmittersCustom(e as Engine),
      loadPolygonShape(e as Engine),
      loadRibbonShape(e as Engine),
      loadSquareShape(e as Engine),
      loadRollUpdater(e as Engine),
      loadRotateUpdater(e as Engine),
      loadTiltUpdater(e as Engine),
      loadWobbleUpdater(e as Engine),
    ]);

    e.pluginManager.addPreset(presetName, options);
  });
}
