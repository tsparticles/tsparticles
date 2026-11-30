import type { IEngine } from "@tsparticles/core";
import type { InfectableContainer } from "./Types.js";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadInfectionPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const interactivityEngine = e as InteractivityEngine,
      [{ ensureInteractivityPluginLoaded }, { InfectionPlugin }] =
        await Promise.all([
          import("@tsparticles/plugin-interactivity/lazy"),
          import("./InfectionPlugin.js"),
        ]);

    ensureInteractivityPluginLoaded(interactivityEngine);

    interactivityEngine.pluginManager.addPlugin(new InfectionPlugin());

    interactivityEngine.pluginManager.addInteractor?.(
      "particlesInfection",
      async (container) => {
        const { ParticlesInfecter } = await import("./ParticlesInfecter.js");

        return new ParticlesInfecter(
          container as unknown as InfectableContainer,
        );
      },
    );
  });
}

export type * from "./Options/Interfaces/IInfection.js";
export type * from "./Options/Interfaces/IInfectionStage.js";
