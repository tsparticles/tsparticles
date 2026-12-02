import type { ICanvasMetrics, ILoadParams } from "./Core/Interfaces/ILoadParams.js";
import type { Engine } from "./Core/Engine/Engine.js";
import type { ISourceOptions } from "./Types/ISourceOptions.js";
import { createEngine } from "./createEngine.js";

export interface WorkerRuntimeProfile {
  register?(engine: Engine): void | Promise<void>;
}

interface AttachMessage {
  canvasMetrics?: ICanvasMetrics;
  element: OffscreenCanvas;
  id: string;
  options?: ISourceOptions;
  requestId?: number;
  type: "attach";
}

type RuntimeMessage =
  | AttachMessage
  | { requestId?: number; type: "destroy" }
  | { requestId?: number; type: "pause" }
  | { requestId?: number; type: "play" }
  | { metrics: ICanvasMetrics; requestId?: number; type: "resize" };

type WorkerScope = typeof globalThis & {
  onmessage: ((event: MessageEvent<unknown>) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
};

function isRecord(value: unknown): value is Record<string, unknown> {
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

function toRuntimeMessage(value: unknown): RuntimeMessage | undefined {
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
      return { requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined, type };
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

/**
 * Installs a minimal scene runtime in a dedicated module worker.
 * @param profile - optional worker-local plugin registration
 */
export function installWorkerRuntime(profile: WorkerRuntimeProfile = {}): void {
  const scope = globalThis as WorkerScope,
    engine = createEngine();
  let container: Awaited<ReturnType<Engine["load"]>> | undefined,
    attachReserved = false;

  scope.onmessage = event => {
    const message = toRuntimeMessage(event.data);

    if (!message) {
      if (isRecord(event.data) && event.data["type"] === "attach") {
        scope.postMessage({
          type: "error",
          error: "invalid OffscreenCanvas attach target",
          requestId: typeof event.data["requestId"] === "number" ? event.data["requestId"] : undefined,
        });
      } else {
        scope.postMessage({
          type: "ack",
          ok: false,
          error: "invalid worker message",
          requestId:
            isRecord(event.data) && typeof event.data["requestId"] === "number" ? event.data["requestId"] : undefined,
        });
      }

      return;
    }

    void (async (): Promise<void> => {
      if (message.type === "attach") {
        if (attachReserved || container) {
          scope.postMessage({
            type: "error",
            error: "worker scene slot is already reserved or occupied",
            requestId: message.requestId,
          });

          return;
        }

        attachReserved = true;
        try {
          await (profile.register ? profile.register(engine) : undefined);
          container = await engine.load({
            id: message.id,
            element: message.element,
            canvasMetrics: message.canvasMetrics,
            options: message.options,
          } satisfies ILoadParams);

          if (!container) {
            attachReserved = false;
            scope.postMessage({ type: "error", error: "worker load was superseded", requestId: message.requestId });

            return;
          }

          const surface = container.canvas.renderCanvas;

          scope.postMessage({
            type: "ready",
            count: container.particles.count,
            width: surface?.width,
            height: surface?.height,
            ratio: container.retina.pixelRatio,
            requestId: message.requestId,
          });
        } catch (error) {
          attachReserved = false;
          scope.postMessage({
            type: "error",
            error: error instanceof Error ? error.message : String(error),
            requestId: message.requestId,
          });
        }

        return;
      }

      if (!container) {
        scope.postMessage({
          type: "ack",
          ok: false,
          error: "worker scene is not attached",
          requestId: message.requestId,
        });

        return;
      }

      try {
        if (message.type === "pause") {
          container.pause();
        } else if (message.type === "play") {
          container.play();
        } else if (message.type === "resize") {
          await container.canvas.updateMetrics(message.metrics);
        } else {
          container.destroy();
          container = undefined;
          attachReserved = false;
          scope.postMessage({ type: "destroyed", remaining: engine.items.length, requestId: message.requestId });

          return;
        }

        const surface = container.canvas.renderCanvas;

        scope.postMessage({
          type: "ack",
          ok: true,
          count: container.particles.count,
          width: surface?.width,
          height: surface?.height,
          ratio: container.retina.pixelRatio,
          playing: container.animationStatus,
          requestId: message.requestId,
        });
      } catch (error) {
        scope.postMessage({
          type: "ack",
          ok: false,
          error: error instanceof Error ? error.message : String(error),
          requestId: message.requestId,
        });
      }
    })();
  };
}
