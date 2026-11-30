import type { IExportImageContainer, IExportPluginInstance } from "./types.js";
import type { IExportImageData } from "./IExportImageData.js";

/** Image export plugin instance */
export class ExportImagePluginInstance implements IExportPluginInstance {
  readonly #container: IExportImageContainer;

  constructor(container: IExportImageContainer) {
    this.#container = container;
  }

  async export(
    type: string,
    data: Record<string, unknown>,
  ): Promise<{ blob?: Blob; supported: boolean }> {
    const res: { blob?: Blob; supported: boolean } = {
      supported: false,
    };

    switch (type) {
      case "image":
        res.supported = true;
        res.blob = await this.#exportImage(data);

        break;
    }

    return res;
  }

  async #exportImage(data: IExportImageData): Promise<Blob | undefined> {
    const element = this.#container.canvas.domElement;

    if (!element) {
      return;
    }

    return new Promise<Blob | undefined>((resolve) => {
      element.toBlob(
        (blob) => {
          if (!blob) {
            resolve(undefined);

            return;
          }

          resolve(blob);
        },
        data.type ?? "image/png",
        data.quality,
      );
    });
  }
}
