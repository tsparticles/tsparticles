import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadExternalPopInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const { ensureInteractivityPluginLoaded } =
        await import("@tsparticles/plugin-interactivity/lazy"),
      interactivityEngine = e as InteractivityEngine;

    ensureInteractivityPluginLoaded(interactivityEngine);

    interactivityEngine.pluginManager.addInteractor?.(
      "externalPop",
      async (container) => {
        const { Popper } = await import("./Popper.js");

        return new Popper(container);
      },
    );
  });
}
