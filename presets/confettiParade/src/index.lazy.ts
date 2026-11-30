import type { EmittersEngine } from "@tsparticles/plugin-emitters/lazy";
import type { Engine } from "@tsparticles/engine/lazy";

const presetNames = ["confettiParade", "confetti-parade"];

/**
 * @param engine - The engine to load the shape in
 */
export async function loadConfettiParadePreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    const [
      { loadBasic },
      { loadEmittersPluginSimple },
      { loadMotionPlugin },
      { loadRotateUpdater },
      { loadSquareShape },
      { loadTiltUpdater },
      { loadWobbleUpdater },
      { loadLifeUpdater },
      { loadRollUpdater },
      { loadConfettiPalette },
      { options },
    ] = await Promise.all([
      import("@tsparticles/basic/lazy"),
      import("@tsparticles/plugin-emitters/plugin/lazy"),
      import("@tsparticles/plugin-motion/lazy"),
      import("@tsparticles/updater-rotate/lazy"),
      import("@tsparticles/shape-square/lazy"),
      import("@tsparticles/updater-tilt/lazy"),
      import("@tsparticles/updater-wobble/lazy"),
      import("@tsparticles/updater-life/lazy"),
      import("@tsparticles/updater-roll/lazy"),
      import("@tsparticles/palette-confetti/lazy"),
      import("./options.js"),
    ]);

    await Promise.all([
      loadBasic(e as Engine),
      loadConfettiPalette(e as Engine),
      loadEmittersPluginSimple(e as EmittersEngine),
      loadSquareShape(e as Engine),
      loadMotionPlugin(e as Engine),
      loadWobbleUpdater(e as Engine),
      loadRollUpdater(e as Engine),
      loadRotateUpdater(e as Engine),
      loadTiltUpdater(e as Engine),
      loadLifeUpdater(e as Engine),
    ]);

    presetNames.forEach((name) => {
      e.pluginManager.addPreset(name, options, false);
    });
  });
}
