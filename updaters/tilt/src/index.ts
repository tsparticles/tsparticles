import type { IEngine } from "@tsparticles/core";
import type { TiltContainer } from "./Types.js";
import { TiltUpdater } from "./TiltUpdater.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the updater for
 */
export async function loadTiltUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("tilt", (container) => {
      return Promise.resolve(new TiltUpdater(container as TiltContainer));
    });
  });
}
