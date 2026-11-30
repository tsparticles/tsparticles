import type { IEngine } from "@tsparticles/core";

const paletteName = "rgb-primaries";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadRgbPrimariesPalette(engine: IEngine): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    const { options } = await import("./options.js");

    e.pluginManager.addPalette(paletteName, options);
  });
}
