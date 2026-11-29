import type { IEngine } from "@tsparticles/core";
import { Plugin } from "./plugin.js";

/**
 * @param engine - The engine instance
 */
export async function loadTemplatePlugin(engine: IEngine): Promise<void> {
    await engine.pluginManager.register(e => {
        e.pluginManager.addPlugin(new Plugin());
    });
}
