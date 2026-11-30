import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadExternalTrailInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (engine) => {
    const e = engine as InteractivityEngine,
      { ensureInteractivityPluginLoaded } =
        await import("@tsparticles/plugin-interactivity/lazy");

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addInteractor?.("externalTrail", async (container) => {
      const { TrailMaker } = await import("./TrailMaker.js");

      return new TrailMaker(container.engine, container);
    });
  });
}

export * from "./Options/Classes/Trail.js";
export type * from "./Options/Interfaces/ITrail.js";
export type { ITrailColorWeight } from "./Options/Interfaces/ITrailColorWeight.js";
export type { ITrailColorCoords } from "./Options/Interfaces/ITrailColorCoords.js";
export type { ITrailColorComponent } from "./Options/Interfaces/ITrailColorComponent.js";
