import {
  type InteractivityEngine,
  ensureInteractivityPluginLoaded,
} from "@tsparticles/plugin-interactivity";
export type { DragContainer, DragMode, IDragMode } from "./Types.js";
export { Drag } from "./Options/Classes/Drag.js";
import { Dragger } from "./Dragger.js";
import type { IEngine } from "@tsparticles/core";
export type { IDrag } from "./Options/Interfaces/IDrag.js";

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

  await engine.pluginManager.register((e) => {
    const interactivityEngine = e as InteractivityEngine;

    ensureInteractivityPluginLoaded(interactivityEngine);

    interactivityEngine.pluginManager.addInteractor?.(
      "externalDrag",
      (container) => {
        return Promise.resolve(new Dragger(container));
      },
    );
  });
}
