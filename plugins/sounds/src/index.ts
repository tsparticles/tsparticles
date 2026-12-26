import type { Engine } from "@tsparticles/engine";
import type { IEngine } from "@tsparticles/core";
import type { SoundsEngine } from "./types.js";
import { SoundsPlugin } from "./SoundsPlugin.js";
import { registerSoundsWorkerExtension } from "./worker.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSoundsPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);
  registerSoundsWorkerExtension(engine as Engine);

  await engine.pluginManager.register(e => {
    e.pluginManager.addPlugin(new SoundsPlugin(e as SoundsEngine));
  });
}
