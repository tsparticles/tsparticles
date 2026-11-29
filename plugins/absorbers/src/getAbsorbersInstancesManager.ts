import type { AbsorberEngine } from "./AbsorberContainer.js";
import type { AbsorbersInstancesManager } from "./AbsorbersInstancesManager.js";
import type { IPluginManager } from "@tsparticles/core";

const instancesManagers = new WeakMap<
  IPluginManager,
  Promise<AbsorbersInstancesManager>
>();

/**
 * @param engine - The engine instance whose plugin manager resolves the absorbers manager.
 * @returns A promise for the manager associated with the given engine.
 */
export function getAbsorbersInstancesManager(
  engine: AbsorberEngine,
): Promise<AbsorbersInstancesManager> {
  const pluginManager = engine.pluginManager;

  let manager = instancesManagers.get(pluginManager);

  if (!manager) {
    manager = import("./AbsorbersInstancesManager.js")
      .then(
        ({ AbsorbersInstancesManager }) =>
          new AbsorbersInstancesManager(engine),
      )
      .catch((error: unknown) => {
        instancesManagers.delete(pluginManager);

        throw error;
      });

    instancesManagers.set(pluginManager, manager);
  }

  return manager;
}
