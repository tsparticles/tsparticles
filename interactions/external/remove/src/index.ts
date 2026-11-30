import {
  type InteractivityEngine,
  ensureInteractivityPluginLoaded,
} from "@tsparticles/plugin-interactivity";
import type { IEngine } from "@tsparticles/core";
import { Remover } from "./Remover.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadExternalRemoveInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((engine) => {
    const e = engine as InteractivityEngine;

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addInteractor?.("externalRemove", (container) => {
      return Promise.resolve(new Remover(container));
    });
  });
}

export * from "./Options/Classes/Remove.js";
export type * from "./Options/Interfaces/IRemove.js";
