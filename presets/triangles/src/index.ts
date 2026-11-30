import type { Engine } from "@tsparticles/engine";
import { loadBasic } from "@tsparticles/basic";
import { loadInteractivityPlugin } from "@tsparticles/plugin-interactivity";
import { loadParticlesLinksInteraction } from "@tsparticles/interaction-particles-links";
import { options } from "./options.js";

const presetName = "triangles";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadTrianglesPreset(engine: Engine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    // The callback uses this live Engine instance, though register types it as IEngine.
    const loadInteractivityForTriangles = async (e: Engine): Promise<void> => {
      await loadInteractivityPlugin(e);

      await loadParticlesLinksInteraction(e);
    };

    await Promise.all([
      loadBasic(e as Engine),
      loadInteractivityForTriangles(e as Engine),
    ]);

    e.pluginManager.addPreset(presetName, options);
  });
}
