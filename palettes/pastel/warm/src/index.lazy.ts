import type { IEngine } from "@tsparticles/core";

const paletteName = "pastel-warm";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadPastelWarmPalette(engine: IEngine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    const { options } = await import("./options.js");

    e.pluginManager.addPalette(paletteName, options);
  });
}
