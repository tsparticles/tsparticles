import type { IEngine } from "@tsparticles/core";
import { PathDrawer } from "./PathDrawer.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadPathShape(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addShape(["path"], () => Promise.resolve(new PathDrawer()));
  });
}
