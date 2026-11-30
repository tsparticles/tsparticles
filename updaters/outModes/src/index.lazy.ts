import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine instance loading this plugin
 */
export async function loadOutModesUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("outModes", async (container) => {
      const { OutOfCanvasUpdater } = await import("./OutOfCanvasUpdater.js");

      return new OutOfCanvasUpdater(
        container as ConstructorParameters<typeof OutOfCanvasUpdater>[0],
      );
    });
  });
}
