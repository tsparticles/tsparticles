import { HwbColorManager } from "./HwbColorManager.js";
import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * This function is used to load the HWB color plugin
 * @param engine - The engine that will use the plugin
 */
export async function loadHwbColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const colorEngine = e as IColorPluginEngine;

    colorEngine.addColorManager(
      "hwb",
      new HwbColorManager(colorEngine.getRandomFn()),
    );
  });
}
