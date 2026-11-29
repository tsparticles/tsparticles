import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine instance
 */
export async function loadMotionPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const { MotionPlugin } = await import("./MotionPlugin.js");

    e.pluginManager.addPlugin(new MotionPlugin());
  });
}
