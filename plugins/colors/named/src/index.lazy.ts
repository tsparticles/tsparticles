import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * This function is used to load the named color plugin lazily
 * @param engine - The engine, used to add the plugin
 */
export async function loadNamedColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const colorEngine = e as IColorPluginEngine,
      { NamedColorManager } = await import("./NamedColorManager.js");

    colorEngine.addColorManager("named", new NamedColorManager(colorEngine));
  });
}
