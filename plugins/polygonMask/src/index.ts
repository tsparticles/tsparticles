import type { Engine } from "@tsparticles/engine";
import type { PolygonMaskEngine } from "./types.js";
import { PolygonMaskPlugin } from "./PolygonMaskPlugin.js";
import { registerPolygonMaskWorkerExtension } from "./worker.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to add the plugin to
 */
export async function loadPolygonMaskPlugin(engine: PolygonMaskEngine): Promise<void> {
  engine.checkVersion(__VERSION__);
  registerPolygonMaskWorkerExtension(engine as Engine);

  await engine.pluginManager.register(e => {
    const pluginManager = (e as PolygonMaskEngine).pluginManager;

    pluginManager.addPlugin(new PolygonMaskPlugin(pluginManager));
  });
}

export * from "./Enums/PolygonMaskInlineArrangement.js";
export * from "./Enums/PolygonMaskMoveType.js";
export * from "./Enums/PolygonMaskType.js";
