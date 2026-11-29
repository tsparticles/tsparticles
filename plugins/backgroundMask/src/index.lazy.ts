import type { IColorProvider, IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine instance
 */
export async function loadBackgroundMaskPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const { BackgroundMaskPlugin } = await import("./BackgroundMaskPlugin.js");

    e.pluginManager.addPlugin(
      new BackgroundMaskPlugin(e as IEngine & IColorProvider),
    );
  });
}
