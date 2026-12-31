import type { ICanvasMetrics, ISourceOptions } from "@tsparticles/engine";
import type { WorkerPointerRecord, WorkerWheelRecord } from "../Host/WorkerSceneTypes.js";

export interface AttachMessage {
  canvasMetrics?: ICanvasMetrics;
  element: OffscreenCanvas;
  extensions?: Record<string, unknown>;
  id: string;
  options?: ISourceOptions;
  requestId?: number;
  type: "attach";
}

export type RuntimeMessage =
  | AttachMessage
  | { options: Record<string, unknown>; requestId?: number; type: "addEmitter" }
  | { requestId?: number; type: "destroy" }
  | { requestId?: number; type: "pause" }
  | { requestId?: number; type: "play" }
  | { requestId?: number; type: "stop" }
  | { record: WorkerPointerRecord; requestId?: number; type: "pointer" }
  | { exportType: string; options: Record<string, unknown>; requestId?: number; type: "export" }
  | { record: WorkerWheelRecord; requestId?: number; type: "wheel" }
  | { hidden: boolean; requestId?: number; type: "visibility" }
  | { metrics: ICanvasMetrics; requestId?: number; type: "resize" };

export type WorkerScope = typeof globalThis & {
  onmessage: ((event: MessageEvent<unknown>) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCanvasMetrics(value: unknown): value is ICanvasMetrics {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value["height"] === "number" && typeof value["width"] === "number" && typeof value["pixelRatio"] === "number"
  );
}

export function toRuntimeMessage(value: unknown): RuntimeMessage | undefined {
  if (!isRecord(value) || typeof value["type"] !== "string") {
    return undefined;
  }

  const type = value["type"];

  switch (type) {
    case "attach": {
      const id = value["id"],
        element = value["element"];

      return typeof id === "string" &&
        typeof element === "object" &&
        element !== null &&
        typeof (element as { getContext?: unknown }).getContext === "function"
        ? {
            canvasMetrics: value["canvasMetrics"] as ICanvasMetrics | undefined,
            element: element as OffscreenCanvas,
            extensions: isRecord(value["extensions"]) ? value["extensions"] : undefined,
            id,
            options: value["options"] as ISourceOptions | undefined,
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type,
          }
        : undefined;
    }
    case "destroy":
    case "pause":
    case "play":
    case "stop":
      return { requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined, type };
    case "addEmitter":
      return isRecord(value["options"])
        ? {
            options: value["options"],
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type,
          }
        : undefined;
    case "visibility":
      return typeof value["hidden"] === "boolean"
        ? {
            hidden: value["hidden"],
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "visibility",
          }
        : undefined;
    case "pointer": {
      if (!isRecord(value["record"])) {
        return undefined;
      }

      const record = value["record"];

      return typeof record["kind"] === "string" &&
        typeof record["layoutRevision"] === "number" &&
        typeof record["sequence"] === "number"
        ? {
            record: record as unknown as WorkerPointerRecord,
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "pointer",
          }
        : undefined;
    }
    case "wheel": {
      if (!isRecord(value["record"])) {
        return undefined;
      }

      const wheel = value["record"];

      return typeof wheel["ctrlKey"] === "boolean" &&
        typeof wheel["deltaY"] === "number" &&
        typeof wheel["layoutRevision"] === "number" &&
        typeof wheel["metaKey"] === "boolean" &&
        typeof wheel["sequence"] === "number" &&
        typeof wheel["x"] === "number" &&
        typeof wheel["y"] === "number"
        ? {
            record: wheel as unknown as WorkerWheelRecord,
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "wheel",
          }
        : undefined;
    }
    case "export":
      return typeof value["exportType"] === "string" && isRecord(value["options"])
        ? {
            exportType: value["exportType"],
            options: value["options"],
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "export",
          }
        : undefined;
    case "resize":
      return isCanvasMetrics(value["metrics"])
        ? {
            metrics: value["metrics"],
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "resize",
          }
        : undefined;
    default:
      return undefined;
  }
}
