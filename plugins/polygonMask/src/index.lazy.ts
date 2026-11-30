import type { PolygonMaskEngine } from "./types.js";

declare const __VERSION__: string;

/**
 * @param engine - The engine to add the plugin to
 */
export async function loadPolygonMaskPlugin(
  engine: PolygonMaskEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const { PolygonMaskPlugin } = await import("./PolygonMaskPlugin.js"),
      pluginManager = (e as PolygonMaskEngine).pluginManager;

    pluginManager.addPlugin(new PolygonMaskPlugin(pluginManager));
  });
}

export * from "./Enums/PolygonMaskInlineArrangement.js";
export * from "./Enums/PolygonMaskMoveType.js";
export * from "./Enums/PolygonMaskType.js";
