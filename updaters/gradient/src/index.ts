import type { IColorProvider, IEngine } from "@tsparticles/core";
import type { GradientContainer } from "./Types.js";
import { GradientUpdater } from "./GradientUpdater.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadGradientUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("gradient", (container) => {
      return Promise.resolve(
        new GradientUpdater(
          e as unknown as IColorProvider,
          container as GradientContainer,
        ),
      );
    });
  });
}
