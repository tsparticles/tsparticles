import type { IEngine } from "@tsparticles/core";
import { options } from "./options.js";

const paletteName = "apple-red";

/**
 * Register the apple-red palette
 * @param engine - The engine to load the shape in
 */
export async function loadAppleRedPalette(engine: IEngine): Promise<void> {
  await engine.pluginManager.register((e) => {
    e.pluginManager.addPalette(paletteName, options);
  });
}
