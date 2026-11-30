import { ExportJSONPlugin } from "./ExportJSONPlugin.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * Loads the JSON export plugin for tsParticles
 * @param engine - The engine to load the shape in
 */
export async function loadExportJSONPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addPlugin(new ExportJSONPlugin());
  });
}
