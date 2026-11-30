import type { EmittersEngine } from "@tsparticles/plugin-emitters/lazy";
import type { Engine } from "@tsparticles/engine/lazy";

const presetName = "squares";

/**
 * @param engine - the engine instance to load the preset into
 */
export async function loadSquaresPreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    const [
      { loadHexColorPlugin },
      { loadEmittersPluginSimple },
      { loadSquareShape },
      { loadRotateUpdater },
      { loadSizeUpdater },
      { loadPaintUpdater },
      { options },
    ] = await Promise.all([
      import("@tsparticles/plugin-hex-color/lazy"),
      import("@tsparticles/plugin-emitters/plugin/lazy"),
      import("@tsparticles/shape-square/lazy"),
      import("@tsparticles/updater-rotate/lazy"),
      import("@tsparticles/updater-size/lazy"),
      import("@tsparticles/updater-paint/lazy"),
      import("./options.js"),
    ]);

    await Promise.all([
      loadHexColorPlugin(e as Engine),
      loadEmittersPluginSimple(e as EmittersEngine),
      loadSquareShape(e as Engine),
      loadRotateUpdater(e as Engine),
      loadSizeUpdater(e as Engine),
      loadPaintUpdater(e as Engine),
    ]);

    e.pluginManager.addPreset(presetName, options);
  });
}
