import type { IEngine } from "@tsparticles/core";

/** @param engine - The engine to load the absorbers extension in */
export async function loadAbsorbersPlugin(engine: IEngine): Promise<void> {
  const [{ loadAbsorbersInteraction }, { loadAbsorbersPluginSimple }] =
    await Promise.all([
      import("./interaction.lazy.js"),
      import("./plugin.lazy.js"),
    ]);

  await loadAbsorbersPluginSimple(engine);
  await loadAbsorbersInteraction(engine);
}

export type * from "./AbsorberContainer.js";
export type * from "./Options/Interfaces/IAbsorber.js";
export type * from "./Options/Interfaces/IAbsorberLife.js";
export type * from "./Options/Interfaces/IAbsorberSize.js";
export type * from "./Options/Interfaces/IAbsorberSizeLimit.js";
export type * from "./Options/Interfaces/IAbsorberSplit.js";
export type * from "./types.js";
