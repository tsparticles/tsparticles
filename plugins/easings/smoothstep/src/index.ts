import type { IEngine } from "@tsparticles/core";
import { easingsFunctions } from "./easingsFunctions.js";

declare const __VERSION__: string;

/**
 * Loads the easing smoothstep plugin for tsParticles
 * @param engine - The engine to load the shape in
 */
export async function loadEasingSmoothstepPlugin(
  engine: IEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    for (const [easing, easingFn] of easingsFunctions) {
      e.pluginManager.addEasing(easing, easingFn);
    }
  });
}
