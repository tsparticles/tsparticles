import type { IEngine } from "@tsparticles/core";
import type { OpacityContainer } from "./Types.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine instance to load the updater for
 */
export async function loadOpacityUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("opacity", async (container) => {
      const { OpacityUpdater } = await import("./OpacityUpdater.js");

      return new OpacityUpdater(container as OpacityContainer);
    });
  });
}
