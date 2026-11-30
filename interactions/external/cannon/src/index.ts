export type { CannonContainer, CannonMode, ICannonMode } from "./Types.js";
import {
  type InteractivityEngine,
  ensureInteractivityPluginLoaded,
} from "@tsparticles/plugin-interactivity";
export { Cannon } from "./Options/Classes/Cannon.js";
import type { CannonContainer } from "./Types.js";
import { Cannoner } from "./Cannoner.js";
import type { IEngine } from "@tsparticles/core";
export type { ICannon } from "./Options/Interfaces/ICannon.js";

declare const __VERSION__: string;

/**
 * Registers the cannon external interaction in the given engine.
 * @param engine - The engine to register the interaction into
 */
export async function loadExternalCannonInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((engine) => {
    const e = engine as InteractivityEngine;

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addInteractor?.(
      "externalCannon",
      (container: CannonContainer) => {
        return Promise.resolve(new Cannoner(container));
      },
    );
  });
}
