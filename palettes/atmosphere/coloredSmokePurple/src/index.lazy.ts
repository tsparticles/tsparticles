import type { IEngine } from "@tsparticles/core";

const paletteName = "colored-smoke-purple";

/**
 * @param engine - The engine to load the shape in
 */
export async function loadColoredSmokePurplePalette(
  engine: IEngine,
): Promise<void> {
  await engine.pluginManager.register(async (e) => {
    const { options } = await import("./options.js");

    e.pluginManager.addPalette(paletteName, options);
  });
}
