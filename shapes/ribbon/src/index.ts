import type { IEngine } from "@tsparticles/core";
import type { IRibbonContainer } from "./RibbonParticle.js";
import { RibbonDrawer } from "./RibbonDrawer.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadRibbonShape(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addShape(["ribbon"], (container) =>
      Promise.resolve(new RibbonDrawer(container as IRibbonContainer)),
    );
  });
}
