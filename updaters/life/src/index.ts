import type { IEngine } from "@tsparticles/core";
import type { LifeContainer } from "./Types.js";
import { LifeUpdater } from "./LifeUpdater.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadLifeUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("life", (container) => {
      return Promise.resolve(new LifeUpdater(container as LifeContainer));
    });
  });
}
