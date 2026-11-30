import type {
  IExportVideoContainer,
  IExportVideoPluginInstance,
} from "./types.js";

/** Video export plugin */
export class ExportVideoPlugin {
  /** Plugin ID */
  readonly id = "export-video";

  async getPlugin(
    container: IExportVideoContainer,
  ): Promise<IExportVideoPluginInstance> {
    const { ExportVideoPluginInstance } =
      await import("./ExportVideoPluginInstance.js");

    return new ExportVideoPluginInstance(container);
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
