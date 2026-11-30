import type { IEngine } from "@tsparticles/core";

const paletteName = "holy-light";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadHolyLightPalette(engine: IEngine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    const { options } = await import("./options.js");

    e.pluginManager.addPalette(paletteName, options);
  });
}
