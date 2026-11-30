import type { IColorPluginEngine } from "./types.js";
import type { IEngine } from "@tsparticles/core";
import { LabColorManager } from "./LabColorManager.js";

declare const __VERSION__: string;

/**
 * This function is used to load the Lab color plugin
 * @param engine - The engine, used to add the color manager
 */
export async function loadLabColorPlugin(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    const colorEngine = e as IColorPluginEngine;

    colorEngine.addColorManager(
      "lab",
      new LabColorManager(colorEngine.getRandomFn()),
    );
  });
}
