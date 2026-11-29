import type { AbsorberEngine } from "./AbsorberContainer.js";
import { AbsorbersPlugin } from "./AbsorbersPlugin.js";
import type { IEngine } from "@tsparticles/core";
import { getAbsorbersInstancesManager } from "./getAbsorbersInstancesManager.js";

declare const __VERSION__: string;

/** @param engine - The engine to load the plugin in */
export async function loadAbsorbersPluginSimple(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const absorberEngine = e as AbsorberEngine,
      instancesManager = await getAbsorbersInstancesManager(absorberEngine);

    e.pluginManager.addPlugin(new AbsorbersPlugin(instancesManager));
  });
}
