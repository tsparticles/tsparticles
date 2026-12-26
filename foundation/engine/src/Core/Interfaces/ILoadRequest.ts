import type { ICanvasMetrics, ILoadParams } from "./ILoadParams.js";
import type { ISourceOptions } from "../../Types/ISourceOptions.js";

/** A load admitted before any canvas is acquired or transferred. */
export interface ILoadRequest {
  readonly allowCanvasTransfer?: boolean;
  readonly canvasMetrics?: ICanvasMetrics;
  readonly element?: ILoadParams["element"];
  readonly generation: number;
  readonly id: string;
  readonly isCurrent: () => boolean;
  readonly selectedOptions: ISourceOptions | undefined;
  readonly signal?: AbortSignal;
}
