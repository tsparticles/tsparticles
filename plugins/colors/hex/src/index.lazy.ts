import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * This function is used to load the hex color plugin
 * @param engine - The engine that will use the plugin
 */
export async function loadHexColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const colorEngine = e as IColorPluginEngine,
      { HexColorManager } = await import("./HexColorManager.js");

    colorEngine.addColorManager("hex", new HexColorManager());
  });
}
