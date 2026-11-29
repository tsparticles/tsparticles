import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";
import { RgbColorManager } from "./RgbColorManager.js";

declare const __VERSION__: string;

/**
 * This function is used to load the RGB color plugin
 * @param engine - The engine that will use the plugin
 */
export async function loadRgbColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const colorEngine = e as IColorPluginEngine;

    colorEngine.addColorManager(
      "rgb",
      new RgbColorManager(colorEngine.getRandomFn()),
    );
  });
}
