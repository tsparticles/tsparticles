import type { IEngine } from "@tsparticles/core";
import { PoissonDiscPlugin } from "./PoissonDiscPlugin.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to add the plugin to
 */
export async function loadPoissonDiscPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addPlugin(new PoissonDiscPlugin());
  });
}
