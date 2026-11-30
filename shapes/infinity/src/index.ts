import type { IEngine } from "@tsparticles/core";
import { InfinityDrawer } from "./InfinityDrawer.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadInfinityShape(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addShape(["infinity"], () =>
      Promise.resolve(new InfinityDrawer()),
    );
  });
}
