import type { ICollisionContainer } from "./Types.js";
import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * @param engine - The engine to use for the interaction
 */
export async function loadParticlesCollisionsInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const [{ ensureInteractivityPluginLoaded }, { OverlapPlugin }] =
        await Promise.all([
          import("@tsparticles/plugin-interactivity/lazy"),
          import("./OverlapPlugin.js"),
        ]),
      interactivityEngine = e as InteractivityEngine;

    ensureInteractivityPluginLoaded(interactivityEngine);

    e.pluginManager.addPlugin(new OverlapPlugin());

    interactivityEngine.pluginManager.addInteractor?.(
      "particlesCollisions",
      async (container) => {
        const { Collider } = await import("./Collider.js");

        return new Collider(container as ICollisionContainer);
      },
    );
  });
}
