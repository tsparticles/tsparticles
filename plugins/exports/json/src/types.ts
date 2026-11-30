/** Container capabilities used by the JSON exporter. */
export interface IExportJSONContainer {
  actualOptions: unknown;
}

/** Shared result contract used by JSON export plugins. */
export interface IExportPluginInstance {
  export(
    type: string,
    data: Record<string, unknown>,
  ): Promise<{ blob?: Blob; supported: boolean }>;
}
