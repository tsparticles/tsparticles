import type { IEngine } from "@tsparticles/core";

const paletteName = "fireworks-neon-stroke";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadFireworksNeonStrokePalette(
  engine: IEngine,
): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    const { options } = await import("./options.js");

    e.pluginManager.addPalette(paletteName, options);
  });
}
