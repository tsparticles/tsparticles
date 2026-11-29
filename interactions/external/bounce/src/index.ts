import {
  type InteractivityEngine,
  ensureInteractivityPluginLoaded,
} from "@tsparticles/plugin-interactivity";
import { Bouncer } from "./Bouncer.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * Loads the external bounce interaction plugin
 * @param engine - The engine instance to register the plugin with
 */
export async function loadExternalBounceInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e: IEngine) => {
    const interactivityEngine = e as InteractivityEngine;

    ensureInteractivityPluginLoaded(interactivityEngine);

    interactivityEngine.pluginManager.addInteractor?.(
      "externalBounce",
      (container) => {
        return Promise.resolve(new Bouncer(container));
      },
    );
  });
}

export * from "./Options/Classes/Bounce.js";
export type * from "./Options/Interfaces/IBounce.js";
