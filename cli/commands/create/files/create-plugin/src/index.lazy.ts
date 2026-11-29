import type { IEngine } from "@tsparticles/core";

/**
 * @param engine - The engine instance
 */
export async function loadTemplatePlugin(engine: IEngine): Promise<void> {
    const { Plugin } = await import("./plugin.js");

    await engine.addPlugin(new Plugin(/*engine*/));
}
