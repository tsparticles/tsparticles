import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * This function is used to load the Lch color plugin lazily
 * @param engine - The engine, used to add the color manager
 */
export async function loadLchColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const colorEngine = e as IColorPluginEngine,
      { LchColorManager } = await import("./LchColorManager.js");

    colorEngine.addColorManager(
      "lch",
      new LchColorManager(colorEngine.getRandomFn()),
    );
  });
}
