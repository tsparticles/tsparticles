import type { AbsorberContainer, AbsorberEngine } from "./AbsorberContainer.js";
import {
  type InteractivityEngine,
  ensureInteractivityPluginLoaded,
} from "@tsparticles/plugin-interactivity";
import { AbsorbersInteractor } from "./AbsorbersInteractor.js";
import type { IEngine } from "@tsparticles/core";
import { getAbsorbersInstancesManager } from "./getAbsorbersInstancesManager.js";

declare const __VERSION__: string;

/** @param engine - The engine to load the interaction in */
export async function loadAbsorbersInteraction(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const interactivityEngine = e as InteractivityEngine & AbsorberEngine,
      instancesManager =
        await getAbsorbersInstancesManager(interactivityEngine);

    ensureInteractivityPluginLoaded(interactivityEngine);

    interactivityEngine.pluginManager.addInteractor?.(
      "externalAbsorbers",
      (container) => {
        return Promise.resolve(
          new AbsorbersInteractor(
            container as unknown as AbsorberContainer,
            instancesManager,
          ),
        );
      },
    );
  });
}

export type * from "./AbsorberContainer.js";
export type * from "./AbsorberInstance.js";
export type * from "./AbsorbersInstancesManager.js";
export * from "./getAbsorbersInstancesManager.js";
export * from "./Options/Classes/Absorber.js";
export * from "./Options/Classes/AbsorberLife.js";
export * from "./Options/Classes/AbsorberSize.js";
export * from "./Options/Classes/AbsorberSizeLimit.js";
export * from "./Options/Classes/AbsorberSplit.js";
export type * from "./Options/Interfaces/IAbsorber.js";
export type * from "./Options/Interfaces/IAbsorberLife.js";
export type * from "./Options/Interfaces/IAbsorberSize.js";
export type * from "./Options/Interfaces/IAbsorberSizeLimit.js";
export type * from "./Options/Interfaces/IAbsorberSplit.js";
export type * from "./types.js";
