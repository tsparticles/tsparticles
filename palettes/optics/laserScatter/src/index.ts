import type { IEngine } from "@tsparticles/core";
import { options } from "./options.js";

const paletteName = "laser-scatter";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadLaserScatterPalette(engine: IEngine): Promise<void> {
  await engine.pluginManager.register((e) => {
    e.pluginManager.addPalette(paletteName, options);
  });
}
