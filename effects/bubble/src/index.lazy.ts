import type { IEngine as Engine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadBubbleEffect(engine: Engine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addEffect("bubble", async () => {
      const { BubbleDrawer } = await import("./BubbleDrawer.js");

      return new BubbleDrawer();
    });
  });
}
