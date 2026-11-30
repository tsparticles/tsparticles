import type { Engine } from "@tsparticles/engine";
import { loadBasic } from "@tsparticles/basic";
import { loadEmittersPluginSimple } from "@tsparticles/plugin-emitters/plugin";
import { loadEmittersShapeSquare } from "@tsparticles/plugin-emitters-shape-square";
import { loadLifeUpdater } from "@tsparticles/updater-life";
import { loadTrailPlugin } from "@tsparticles/plugin-trail";
import { options } from "./options.js";

const presetName = "hyperspace";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadHyperspacePreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    // The callback uses this live Engine instance, though register types it as IEngine.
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
