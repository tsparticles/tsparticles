import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

export type { IDrag } from "./Options/Interfaces/IDrag.js";
export type { DragContainer, DragMode, IDragMode } from "./Types.js";
export { Drag } from "./Options/Classes/Drag.js";

declare const __VERSION__: string;

/**
 * Loads the external drag interaction into the given engine.
 * After loading, particles can be clicked and dragged around the canvas
 * by setting `interactivity.events.onClick.mode` to `"drag"`.
 * @param engine - The engine to register the interaction into
 */
export async function loadExternalDragInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const { ensureInteractivityPluginLoaded } =
        await import("@tsparticles/plugin-interactivity/lazy"),
      interactivityEngine = e as InteractivityEngine;

    ensureInteractivityPluginLoaded(interactivityEngine);

    interactivityEngine.pluginManager.addInteractor?.(
      "externalDrag",
      async (container) => {
        const { Dragger } = await import("./Dragger.js");

        return new Dragger(container);
      },
    );
  });
}
