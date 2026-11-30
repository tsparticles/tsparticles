import type { AbsorberContainer, AbsorberEngine } from "./AbsorberContainer.js";
import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/** @param engine - The engine to load the interaction in */
export async function loadAbsorbersInteraction(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const [
        { ensureInteractivityPluginLoaded },
        { getAbsorbersInstancesManager },
      ] = await Promise.all([
        import("@tsparticles/plugin-interactivity/lazy"),
        import("./getAbsorbersInstancesManager.js"),
      ]),
      interactivityEngine = e as InteractivityEngine & AbsorberEngine,
      instancesManager =
        await getAbsorbersInstancesManager(interactivityEngine);

    ensureInteractivityPluginLoaded(interactivityEngine);

    interactivityEngine.pluginManager.addInteractor?.(
      "externalAbsorbers",
      async (container) => {
        const { AbsorbersInteractor } =
          await import("./AbsorbersInteractor.js");

        return new AbsorbersInteractor(
          container as unknown as AbsorberContainer,
          instancesManager,
        );
      },
    );
  });
}

export type * from "./AbsorberContainer.js";
export type * from "./Options/Interfaces/IAbsorber.js";
export type * from "./Options/Interfaces/IAbsorberLife.js";
export type * from "./Options/Interfaces/IAbsorberSize.js";
export type * from "./Options/Interfaces/IAbsorberSizeLimit.js";
export type * from "./Options/Interfaces/IAbsorberSplit.js";
export type * from "./types.js";
