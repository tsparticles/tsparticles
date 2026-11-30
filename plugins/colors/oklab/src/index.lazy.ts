import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * This function is used to load the Oklab color plugin lazily
 * @param engine - The engine, used to add the color manager
 */
export async function loadOklabColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const colorEngine = e as IColorPluginEngine,
      { OklabColorManager } = await import("./OklabColorManager.js");

    colorEngine.addColorManager(
      "oklab",
      new OklabColorManager(colorEngine.getRandomFn()),
    );
  });
}
