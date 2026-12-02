import type { IEngine } from "@tsparticles/core";
import { ShapeDrawer } from "./ShapeDrawer.js";

/**
 * @param engine - the engine instance to load the shape into
 */
export async function loadTemplateShape(engine: IEngine): Promise<void> {
  await engine.pluginManager.register((e) => {
    e.pluginManager.addShape(["template"], () =>
      Promise.resolve(new ShapeDrawer()),
    );
  });
}
