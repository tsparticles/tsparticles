import type { EmitterContainer } from "./EmitterContainer.js";
import type { EmittersEngine } from "./EmittersEngine.js";

declare const __VERSION__: string;

/**
 * @param engine - The [[EmittersEngine]] instance to load the plugin into
 */
export async function loadEmittersInteraction(
  engine: EmittersEngine,
): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register(async (e) => {
    const emittersEngine = e as EmittersEngine,
      [
        { ensureInteractivityPluginLoaded },
        { addEmittersShapesManager },
        { getEmittersInstancesManager },
      ] = await Promise.all([
        import("@tsparticles/plugin-interactivity/lazy"),
        import("./addEmittersShapesManager.js"),
        import("./getEmittersInstancesManager.js"),
      ]),
      instancesManager = await getEmittersInstancesManager(emittersEngine);

    ensureInteractivityPluginLoaded(emittersEngine);

    await addEmittersShapesManager(emittersEngine);

    emittersEngine.pluginManager.addInteractor?.(
      "externalEmitters",
      async (container) => {
        const { EmittersInteractor } = await import("./EmittersInteractor.js");

        return new EmittersInteractor(
          instancesManager,
          container as unknown as EmitterContainer,
        );
      },
    );
  });
}

export type * from "./EmitterContainer.js";
export * from "./EmitterShapeBase.js";
export type * from "./EmittersEngine.js";
export type * from "./IEmitterShape.js";
export type * from "./IEmitterShapeGenerator.js";
export * from "./Enums/EmitterClickMode.js";
export type * from "./IRandomPositionData.js";
