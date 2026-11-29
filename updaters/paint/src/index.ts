import type { IColorProvider, IEngine } from "@tsparticles/core";
import type { PaintContainer } from "./Types.js";
import { PaintUpdater } from "./PaintUpdater.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadPaintUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("paint", (container) => {
      return Promise.resolve(
        new PaintUpdater(
          e as unknown as IColorProvider,
          container as PaintContainer,
        ),
      );
    });
  });
}
