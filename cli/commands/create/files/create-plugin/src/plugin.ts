import type { ISourceOptions } from "@tsparticles/core";
import type { PluginInstance } from "./PluginInstance.js";

interface IPlugin {
    readonly id: string;
    getPlugin(container: unknown): Promise<PluginInstance>;
    loadOptions(container: unknown, options: unknown, source?: ISourceOptions): void;
    needsPlugin(options?: ISourceOptions): boolean;
}

/**
 */
export class Plugin implements IPlugin {
    readonly id;

    //readonly #engine;

    constructor() {
        this.id = "#template#";
    }

    async getPlugin(_container: unknown): Promise<PluginInstance> {
        const { PluginInstance } = await import("./PluginInstance.js");

        return new PluginInstance();
    }

    loadOptions(_container: unknown, _options: unknown, _source?: ISourceOptions): void {
        if (!this.needsPlugin()) {
            // ignore plugin options when not needed

            return;
        }

        // Load your options here
    }

    needsPlugin(_options?: ISourceOptions): boolean {
        return true; // add your condition here, replace true with condition if needed
    }
}
