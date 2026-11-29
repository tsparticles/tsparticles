import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";
import { LchColorManager } from "./LchColorManager.js";

declare const __VERSION__: string;

/**
 * This function is used to load the Lch color plugin
 * @param engine - The engine, used to add the color manager
 */
export async function loadLchColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const colorEngine = e as IColorPluginEngine;

    colorEngine.addColorManager(
      "lch",
      new LchColorManager(colorEngine.getRandomFn()),
    );
  });
}
