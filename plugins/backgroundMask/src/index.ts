import type { IColorProvider, IEngine } from "@tsparticles/core";
import { BackgroundMaskPlugin } from "./BackgroundMaskPlugin.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine instance
 */
export async function loadBackgroundMaskPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addPlugin(
      new BackgroundMaskPlugin(e as IEngine & IColorProvider),
    );
  });
}
