import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * This function is used to load the HSL color plugin
 * @param engine - The engine that will use the plugin
 */
export async function loadHslColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const colorEngine = e as IColorPluginEngine,
      { HslColorManager } = await import("./HslColorManager.js");

    colorEngine.addColorManager(
      "hsl",
      new HslColorManager(colorEngine.getRandomFn()),
    );
  });
}
