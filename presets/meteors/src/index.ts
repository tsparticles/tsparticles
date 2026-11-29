import type { Engine } from "@tsparticles/engine";
import { loadBasic } from "@tsparticles/basic";
import { loadEmittersPluginSimple } from "@tsparticles/plugin-emitters/plugin";
import { loadEmittersShapeSquare } from "@tsparticles/plugin-emitters-shape-square";
import { loadTrailEffect } from "@tsparticles/effect-trail";
import { options } from "./options.js";

const presetName = "meteors";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadMeteorsPreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    // The callback uses this live Engine instance, though register types it as IEngine.
    const loadEmittersCustom = async (eng: Engine): Promise<void> => {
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
