import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadExternalRepulseInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (engine) => {
    const e = engine as InteractivityEngine,
      { ensureInteractivityPluginLoaded } =
        await import("@tsparticles/plugin-interactivity/lazy");

    ensureInteractivityPluginLoaded(e);

    const pluginManager = e.pluginManager;

    pluginManager.addInteractor?.("externalRepulse", async (container) => {
      const { Repulser } = await import("./Repulser.js");

      return new Repulser(pluginManager, container);
    });
  });
}

export * from "./Options/Classes/RepulseBase.js";
export * from "./Options/Classes/RepulseDiv.js";
export * from "./Options/Classes/Repulse.js";
export type * from "./Options/Interfaces/IRepulseBase.js";
export type * from "./Options/Interfaces/IRepulseDiv.js";
export type * from "./Options/Interfaces/IRepulse.js";
