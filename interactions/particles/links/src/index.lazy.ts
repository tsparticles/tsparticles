import type { LinkContainer, LinkEngine } from "./Types.js";
import type { IEngine } from "@tsparticles/core";
import type { InteractivityEngine } from "@tsparticles/plugin-interactivity/lazy";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadParticlesLinksInteraction(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async engine => {
    const e = engine as InteractivityEngine & LinkEngine,
      [
        { ensureInteractivityPluginLoaded },
        { LinksPlugin },
      ] = await Promise.all([
        import("@tsparticles/plugin-interactivity/lazy"),
        import("./LinksPlugin.js"),
      ]);

    ensureInteractivityPluginLoaded(e);

    e.pluginManager.addPlugin(new LinksPlugin(e));

    e.pluginManager.addInteractor?.("particlesLinks", async container => {
      const { Linker } = await import("./Linker.js");

      return new Linker(e, container as LinkContainer);
    });
  });
}

export * from "./Options/Classes/Links.js";
export * from "./Options/Classes/LinksShadow.js";
export * from "./Options/Classes/LinksTriangle.js";
export type * from "./Options/Interfaces/ILinks.js";
export type * from "./Options/Interfaces/ILinksShadow.js";
export type * from "./Options/Interfaces/ILinksTriangle.js";
