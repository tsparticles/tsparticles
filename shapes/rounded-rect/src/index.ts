import type { IEngine } from "@tsparticles/core";
import { RoundedRectDrawer } from "./RoundedRectDrawer.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadRoundedRectShape(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addShape(["rounded-rect"], () =>
      Promise.resolve(new RoundedRectDrawer()),
    );
  });
}
