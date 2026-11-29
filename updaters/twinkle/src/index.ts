import type { IColorProvider, IEngine } from "@tsparticles/core";
import type { TwinkleContainer } from "./Types.js";
import { TwinkleUpdater } from "./TwinkleUpdater.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadTwinkleUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("twinkle", (container) => {
      return Promise.resolve(
        new TwinkleUpdater(
          e as unknown as IColorProvider,
          container as TwinkleContainer,
        ),
      );
    });
  });
}
