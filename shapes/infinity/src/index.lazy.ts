import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadInfinityShape(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const { InfinityDrawer } = await import("./InfinityDrawer.js");

    e.pluginManager.addShape(["infinity"], () =>
      Promise.resolve(new InfinityDrawer()),
    );
  });
}
