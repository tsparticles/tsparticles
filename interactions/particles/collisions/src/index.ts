import {
  type InteractivityEngine,
  ensureInteractivityPluginLoaded,
} from "@tsparticles/plugin-interactivity";
import { Collider } from "./Collider.js";
import type { ICollisionContainer } from "./Types.js";
import type { IEngine } from "@tsparticles/core";
import { OverlapPlugin } from "./OverlapPlugin.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to use for the interaction
 */
export async function loadParticlesCollisionsInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const interactivityEngine = e as InteractivityEngine;

    ensureInteractivityPluginLoaded(interactivityEngine);

    e.pluginManager.addPlugin(new OverlapPlugin());

    interactivityEngine.pluginManager.addInteractor?.(
      "particlesCollisions",
      (container) => {
        return Promise.resolve(new Collider(container as ICollisionContainer));
      },
    );
  });
}
