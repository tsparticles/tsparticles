import type { IExportJSONContainer, IExportPluginInstance } from "./types.js";

/** JSON export plugin */
export class ExportJSONPlugin {
  /** Plugin ID */
  readonly id = "export-json";

  async getPlugin(
    container: IExportJSONContainer,
  ): Promise<IExportPluginInstance> {
    const { ExportJSONPluginInstance } =
      await import("./ExportJSONPluginInstance.js");

    return new ExportJSONPluginInstance(container);
  }

  loadOptions(): void {
    // do nothing
  }

  /**
   * Checks if the plugin is needed
   * @returns The boolean value
   */
  needsPlugin(): boolean {
    return true;
  }
}
