import type { AbsorberEngine } from "./AbsorberContainer.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/** @param engine - The engine to load the plugin in */
export async function loadAbsorbersPluginSimple(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const [{ getAbsorbersInstancesManager }, { AbsorbersPlugin }] =
        await Promise.all([
          import("./getAbsorbersInstancesManager.js"),
          import("./AbsorbersPlugin.js"),
        ]),
      instancesManager = await getAbsorbersInstancesManager(
        e as AbsorberEngine,
      );

    e.pluginManager.addPlugin(new AbsorbersPlugin(instancesManager));
  });
}
