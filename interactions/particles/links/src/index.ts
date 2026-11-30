import {
  type InteractivityEngine,
  ensureInteractivityPluginLoaded,
} from "@tsparticles/plugin-interactivity";
import type { LinkContainer, LinkEngine } from "./Types.js";
import type { IEngine } from "@tsparticles/core";
import { Linker } from "./Linker.js";
import { LinksPlugin } from "./LinksPlugin.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadParticlesLinksInteraction(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((engine) => {
    const e = engine as InteractivityEngine & LinkEngine;

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addPlugin(new LinksPlugin(e));

    e.pluginManager.addInteractor?.("particlesLinks", (container) => {
      return Promise.resolve(new Linker(e, container as LinkContainer));
    });
  });
}

export * from "./Options/Classes/Links.js";
export * from "./Options/Classes/LinksShadow.js";
export * from "./Options/Classes/LinksTriangle.js";
export type * from "./Options/Interfaces/ILinks.js";
export type * from "./Options/Interfaces/ILinksShadow.js";
export type * from "./Options/Interfaces/ILinksTriangle.js";
