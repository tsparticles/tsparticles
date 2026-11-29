import type { IEngine } from "@tsparticles/core";
import type { TrailContainer } from "./TrailDrawer.js";
import { TrailDrawer } from "./TrailDrawer.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadTrailEffect(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addEffect("trail", (container) =>
      Promise.resolve(new TrailDrawer(container as TrailContainer)),
    );
  });
}
