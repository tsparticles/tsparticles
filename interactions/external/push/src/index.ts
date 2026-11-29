import {
  type InteractivityEngine,
  ensureInteractivityPluginLoaded,
} from "@tsparticles/plugin-interactivity";
import type { IEngine } from "@tsparticles/core";
import type { PushContainer } from "./Types.js";
import { Pusher } from "./Pusher.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to use for the interaction
 */
export async function loadExternalPushInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((engine) => {
    const e = engine as InteractivityEngine;

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addInteractor?.("externalPush", (container) => {
      return Promise.resolve(new Pusher(container as PushContainer));
    });
  });
}

export * from "./Options/Classes/Push.js";
export type * from "./Options/Interfaces/IPush.js";
