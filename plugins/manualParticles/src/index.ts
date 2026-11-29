import type { IEngine } from "@tsparticles/core";
import { ManualParticlesPlugin } from "./ManualParticlesPlugin.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine instance
 */
export async function loadManualParticlesPlugin(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addPlugin(new ManualParticlesPlugin());
  });
}
