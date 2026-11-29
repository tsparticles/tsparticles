import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * Loads the external bounce interaction plugin (lazy version)
 * @param engine - The engine instance to register the plugin with
 */
export async function loadExternalBounceInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e: IEngine) => {
    const { ensureInteractivityPluginLoaded } =
        await import("@tsparticles/plugin-interactivity/lazy"),
      interactivityEngine = e as InteractivityEngine;

    ensureInteractivityPluginLoaded(interactivityEngine);

    interactivityEngine.pluginManager.addInteractor?.(
      "externalBounce",
      async (container) => {
        const { Bouncer } = await import("./Bouncer.js");

        return new Bouncer(container);
      },
    );
  });
}

export * from "./Options/Classes/Bounce.js";
export type * from "./Options/Interfaces/IBounce.js";
