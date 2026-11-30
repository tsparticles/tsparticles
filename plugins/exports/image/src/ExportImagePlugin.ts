import type { IExportImageContainer, IExportPluginInstance } from "./types.js";

/** Image export plugin */
export class ExportImagePlugin {
  /** Plugin ID */
  readonly id = "export-image";

  async getPlugin(
    container: IExportImageContainer,
  ): Promise<IExportPluginInstance> {
    const { ExportImagePluginInstance } =
      await import("./ExportImagePluginInstance.js");

    return new ExportImagePluginInstance(container);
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
