import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadLightInteraction(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (engine) => {
    const e = engine as InteractivityEngine,
      { ensureInteractivityPluginLoaded } =
        await import("@tsparticles/plugin-interactivity/lazy");

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addInteractor?.("externalLight", async (container) => {
      const { ExternalLighter } = await import("./ExternalLighter.js");

      return new ExternalLighter(container.engine, container);
    });
    e.pluginManager.addInteractor?.("particlesLight", async (container) => {
      const { ParticlesLighter } = await import("./ParticlesLighter.js");

      return new ParticlesLighter(container.engine, container);
    });
  });
}

export * from "./Options/Classes/Light.js";
export * from "./Options/Classes/LightArea.js";
export * from "./Options/Classes/LightGradient.js";
export * from "./Options/Classes/LightShadow.js";
export type * from "./Options/Interfaces/ILight.js";
export type * from "./Options/Interfaces/ILightArea.js";
export type * from "./Options/Interfaces/ILightGradient.js";
export type * from "./Options/Interfaces/ILightShadow.js";
