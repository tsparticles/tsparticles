import type { EmittersEngine } from "@tsparticles/plugin-emitters";
import type { Engine } from "@tsparticles/engine";
import { loadBasic } from "@tsparticles/basic";
import { loadDestroyUpdater } from "@tsparticles/updater-destroy";
import { loadEmittersPluginSimple } from "@tsparticles/plugin-emitters/plugin";
import { loadTrailPlugin } from "@tsparticles/plugin-trail";
import { options } from "./options.js";

const presetName = "fountain";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadFountainPreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    await Promise.all([
      loadBasic(e as Engine),
      loadDestroyUpdater(e as Engine),
      loadEmittersPluginSimple(e as EmittersEngine),
      loadTrailPlugin(e as Engine),
    ]);

    e.pluginManager.addPreset(presetName, options);
  });
}
