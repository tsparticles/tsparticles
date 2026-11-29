import type { IEngine } from "@tsparticles/core";
import { options } from "./options.js";

const paletteName = "confetti-pastel";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadConfettiPastelPalette(
  engine: IEngine,
): Promise<void> {
  await engine.pluginManager.register((e) => {
    e.pluginManager.addPalette(paletteName, options);
  });
}
