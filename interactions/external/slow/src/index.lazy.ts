import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadExternalSlowInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (engine) => {
    const e = engine as InteractivityEngine,
      { ensureInteractivityPluginLoaded } =
        await import("@tsparticles/plugin-interactivity/lazy");

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addInteractor?.("externalSlow", async (container) => {
      const { Slower } = await import("./Slower.js");

      return new Slower(container);
    });
  });
}

export * from "./Options/Classes/Slow.js";
export type * from "./Options/Interfaces/ISlow.js";
