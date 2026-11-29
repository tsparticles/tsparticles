import { type ParticlesContainer, ParticlesDrawer } from "./ParticlesDrawer.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * @param engine - The engine to load the shape in
 */
export async function loadParticlesEffect(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addEffect("particles", (container) =>
      Promise.resolve(new ParticlesDrawer(container as ParticlesContainer)),
    );
  });
}
