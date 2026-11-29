import type { IEngine } from "@tsparticles/core";
import type { LifeContainer } from "./Types.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadLifeUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("life", async (container) => {
      const { LifeUpdater } = await import("./LifeUpdater.js");

      return new LifeUpdater(container as LifeContainer);
    });
  });
}
