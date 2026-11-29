import type { IColorProvider, IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine instance
 */
export async function loadRollUpdater(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater("roll", async () => {
      const { RollUpdater } = await import("./RollUpdater.js");

      return new RollUpdater(e as unknown as IColorProvider);
    });
  });
}
