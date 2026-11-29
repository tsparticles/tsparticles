/** Container capabilities used by the image exporter. */
export interface IExportImageContainer {
  canvas: {
    domElement?: HTMLCanvasElement;
  };
}

/** Shared result contract used by image export plugins. */
export interface IExportPluginInstance {
  export(
    type: string,
    data: Record<string, unknown>,
  ): Promise<{ blob?: Blob; supported: boolean }>;
}
