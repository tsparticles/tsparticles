import type { IEngine } from "@tsparticles/core";
import type { SizeContainer } from "./Types.js";
import { SizeUpdater } from "./SizeUpdater.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSizeUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("size", (container) => {
      return Promise.resolve(new SizeUpdater(container as SizeContainer));
    });
  });
}
