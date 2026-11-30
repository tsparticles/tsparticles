import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";
import { NamedColorManager } from "./NamedColorManager.js";

declare const __VERSION__: string;

/**
 * This function is used to load the named color plugin
 * @param engine - The engine, used to add the plugin
 */
export async function loadNamedColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const colorEngine = e as IColorPluginEngine;

    colorEngine.addColorManager("named", new NamedColorManager(colorEngine));
  });
}
