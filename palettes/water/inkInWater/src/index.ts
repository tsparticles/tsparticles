import type { IEngine } from "@tsparticles/core";
import { options } from "./options.js";

const paletteName = "ink-in-water";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadInkInWaterPalette(engine: IEngine): Promise<void> {
  await engine.pluginManager.register((e) => {
    e.pluginManager.addPalette(paletteName, options);
  });
}
