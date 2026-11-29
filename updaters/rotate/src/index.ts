import type { IEngine } from "@tsparticles/core";
import type { RotateContainer } from "./Types.js";
import { RotateUpdater } from "./RotateUpdater.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadRotateUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("rotate", (container) => {
      return Promise.resolve(new RotateUpdater(container as RotateContainer));
    });
  });
}
