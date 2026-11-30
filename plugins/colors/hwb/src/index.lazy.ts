import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * This function is used to load the HWB color plugin lazily
 * @param engine - The engine that will use the plugin
 */
export async function loadHwbColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const colorEngine = e as IColorPluginEngine,
      { HwbColorManager } = await import("./HwbColorManager.js");

    colorEngine.addColorManager(
      "hwb",
      new HwbColorManager(colorEngine.getRandomFn()),
    );
  });
}
