import type { IEngine as Engine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadSpadesSuitShape(engine: Engine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addShape(["spade", "spades"], async () => {
      const { SpadeDrawer } = await import("./SpadeDrawer.js");

      return new SpadeDrawer();
    });
  });
}
