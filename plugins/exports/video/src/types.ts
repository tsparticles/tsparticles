/** Container capabilities used by the video exporter. */
export interface IExportVideoContainer {
  actualOptions: {
    fpsLimit: number;
  };
  canvas: {
    domElement?: HTMLCanvasElement;
  };
  engine: {
    getLogger(): {
      error(message: string, error?: unknown): void;
      warning(message: string): void;
    };
  };
}

/** Container plugin contract for video export. */
export interface IExportVideoPluginInstance {
  destroy(): void;
  export(
    type: string,
    data: Record<string, unknown>,
  ): Promise<{ blob?: Blob; supported: boolean }>;
}
