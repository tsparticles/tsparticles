import type { IEngine } from "@tsparticles/core";
import { options } from "./options.js";

const paletteName = "watermelon";

/**
 *
 * @param engine - The engine to load the shape in
 */
export async function loadWatermelonPalette(engine: IEngine): Promise<void> {
  await engine.pluginManager.register((e) => {
    e.pluginManager.addPalette(paletteName, options);
  });
}
