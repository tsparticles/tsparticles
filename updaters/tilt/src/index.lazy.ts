import type { IEngine } from "@tsparticles/core";
import type { TiltContainer } from "./Types.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the updater for
 */
export async function loadTiltUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("tilt", async (container) => {
      const { TiltUpdater } = await import("./TiltUpdater.js");

      return new TiltUpdater(container as TiltContainer);
    });
  });
}
