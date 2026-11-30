import type { IEngine } from "@tsparticles/core";

const paletteName = "portal";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadPortalPalette(engine: IEngine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    const { options } = await import("./options.js");

    e.pluginManager.addPalette(paletteName, options);
  });
}
