import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";
import { OklchColorManager } from "./OklchColorManager.js";

declare const __VERSION__: string;

/**
 * This function is used to load the Oklch color plugin
 * @param engine - The engine, used to add the color manager
 */
export async function loadOklchColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const colorEngine = e as IColorPluginEngine;

    colorEngine.addColorManager(
      "oklch",
      new OklchColorManager(colorEngine.getRandomFn()),
    );
  });
}
