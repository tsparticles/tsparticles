import type { IEngine } from "@tsparticles/core";
import type { ParticlesContainer } from "./ParticlesDrawer.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadParticlesEffect(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addEffect("particles", async (container) => {
      const { ParticlesDrawer } = await import("./ParticlesDrawer.js");

      return new ParticlesDrawer(container as ParticlesContainer);
    });
  });
}
