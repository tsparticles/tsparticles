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
  type: "attach";
}

type RuntimeMessage =
  | AttachMessage
  | { type: "destroy" }
  | { type: "pause" }
  | { type: "play" }
  | { metrics: ICanvasMetrics; type: "resize" };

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

      return typeof id === "string" && typeof element === "object"
        ? {
            canvasMetrics: value["canvasMetrics"] as ICanvasMetrics | undefined,
            element: element as OffscreenCanvas,
            id,
            options: value["options"] as ISourceOptions | undefined,
            type,
          }
        : undefined;
    }
    case "destroy":
    case "pause":
    case "play":
      return { type };
    case "resize":
      return isCanvasMetrics(value["metrics"]) ? { metrics: value["metrics"], type: "resize" } : undefined;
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
  let container: Awaited<ReturnType<Engine["load"]>> | undefined;

  scope.onmessage = event => {
    const message = toRuntimeMessage(event.data);

    if (!message) {
      scope.postMessage({ type: "ack", ok: false, error: "invalid worker message" });

      return;
    }

    void (async (): Promise<void> => {
      if (message.type === "attach") {
        try {
          await (profile.register ? profile.register(engine) : undefined);
          container = await engine.load({
            id: message.id,
            element: message.element,
            canvasMetrics: message.canvasMetrics,
            options: message.options,
          } satisfies ILoadParams);

          if (!container) {
            scope.postMessage({ type: "error", error: "worker load was superseded" });

            return;
          }

          const surface = container.canvas.renderCanvas;

          scope.postMessage({
            type: "ready",
            count: container.particles.count,
            width: surface?.width,
            height: surface?.height,
            ratio: container.retina.pixelRatio,
          });
        } catch (error) {
          scope.postMessage({
            type: "error",
            error: error instanceof Error ? error.message : String(error),
          });
        }

        return;
      }

      if (!container) {
        scope.postMessage({ type: "ack", ok: false, error: "worker scene is not attached" });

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
          scope.postMessage({ type: "destroyed", remaining: engine.items.length });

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
        });
      } catch (error) {
        scope.postMessage({
          type: "ack",
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    })();
  };
}
