import {
  type InteractivityEngine,
  ensureInteractivityPluginLoaded,
} from "@tsparticles/plugin-interactivity";
import { Grabber } from "./Grabber.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the interaction for.
 */
export async function loadExternalGrabInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((engine) => {
    const e = engine as InteractivityEngine;

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addInteractor?.("externalGrab", (container) => {
      return Promise.resolve(new Grabber(container));
    });
  });
}

export * from "./Options/Classes/Grab.js";
export * from "./Options/Classes/GrabLinks.js";
export type * from "./Options/Interfaces/IGrab.js";
export type * from "./Options/Interfaces/IGrabLinks.js";
