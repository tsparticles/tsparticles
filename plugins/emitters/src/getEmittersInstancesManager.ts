import type {
  EmittersEngine,
  EmittersPluginManager,
} from "./EmittersEngine.js";
import type { EmittersInstancesManager } from "./EmittersInstancesManager.js";

const instancesManagers = new WeakMap<
  EmittersPluginManager,
  Promise<EmittersInstancesManager>
>();

/**
 * @param e - The engine instance providing the plugin manager.
 * @returns A promise that resolves to the emitters instances manager for the engine's plugin manager.
 */
export function getEmittersInstancesManager(
  e: EmittersEngine,
): Promise<EmittersInstancesManager> {
  const pluginManager = e.pluginManager;

  let manager = instancesManagers.get(pluginManager);

  if (!manager) {
    manager = import("./EmittersInstancesManager.js")
      .then(
        ({ EmittersInstancesManager }) =>
          new EmittersInstancesManager(pluginManager),
      )
      .catch((error: unknown) => {
        instancesManagers.delete(pluginManager);

        throw error;
      });

    instancesManagers.set(pluginManager, manager);
  }

  return manager;
}
