import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";
import type { PushContainer } from "./Types.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to use for the interaction
 */
export async function loadExternalPushInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (engine) => {
    const e = engine as InteractivityEngine,
      { ensureInteractivityPluginLoaded } =
        await import("@tsparticles/plugin-interactivity/lazy");

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addInteractor?.("externalPush", async (container) => {
      const { Pusher } = await import("./Pusher.js");

      return new Pusher(container as PushContainer);
    });
  });
}

export * from "./Options/Classes/Push.js";
export type * from "./Options/Interfaces/IPush.js";
