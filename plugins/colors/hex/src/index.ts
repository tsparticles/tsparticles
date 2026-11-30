import { HexColorManager } from "./HexColorManager.js";
import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * This function is used to load the hex color plugin
 * @param engine - The engine that will use the plugin
 */
export async function loadHexColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const colorEngine = e as IColorPluginEngine;

    colorEngine.addColorManager("hex", new HexColorManager());
  });
}
