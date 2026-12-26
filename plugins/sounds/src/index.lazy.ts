import type { Engine } from "@tsparticles/engine";
import type { IEngine } from "@tsparticles/core";
import type { SoundsEngine } from "./types.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSoundsPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async e => {
    const [{ SoundsPlugin }, { registerSoundsWorkerExtension }] = await Promise.all([
      import("./SoundsPlugin.js"),
      import("./worker.js"),
    ]);

    registerSoundsWorkerExtension(e as Engine);
    e.pluginManager.addPlugin(new SoundsPlugin(e as SoundsEngine));
  });
}
