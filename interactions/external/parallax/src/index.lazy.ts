import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadExternalParallaxInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (engine) => {
    const e = engine as InteractivityEngine,
      { ensureInteractivityPluginLoaded } =
        await import("@tsparticles/plugin-interactivity/lazy");

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addInteractor?.("externalParallax", async (container) => {
      const { Parallaxer } = await import("./Parallaxer.js");

      return new Parallaxer(container);
    });
  });
}

export * from "./Options/Classes/Parallax.js";
export type * from "./Options/Interfaces/IParallax.js";
