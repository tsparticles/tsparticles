import type { Engine, ICanvasMetrics, ILoadParams, ISourceOptions } from "@tsparticles/engine";
import type {
  HostContract,
  WorkerClickHit,
  WorkerClickSubscription,
  WorkerPointerRecord,
  WorkerWheelRecord,
} from "./host.js";
import type { WorkerRuntimeExtensionContext } from "./Worker/WorkerRuntimeExtensions.js";
import { createEngine } from "@tsparticles/engine";
import { getWorkerRuntimeExtensions } from "./Worker/WorkerRuntimeExtensions.js";
export type { WorkerClickHit, WorkerClickSubscription, WorkerPointerRecord, WorkerWheelRecord } from "./host.js";
export { registerWorkerRuntimeExtension } from "./Worker/WorkerRuntimeExtensions.js";
export type { WorkerRuntimeExtension, WorkerRuntimeExtensionContext } from "./Worker/WorkerRuntimeExtensions.js";

export interface WorkerRuntimeProfile {
  register?(engine: Engine, host: WorkerHostClient): void | Promise<void>;
}

export type WorkerHostContract = HostContract;

export interface WorkerHostWatchSubscription<T> {
  readonly current: T | undefined;
  close(): void;
}

export interface WorkerHostClient {
  call(contract: WorkerHostContract, operation: string, input: unknown, signal?: AbortSignal): Promise<unknown>;
  subscribeClicks(): WorkerClickSubscription;
  watch<T>(
    contract: WorkerHostContract,
    stream: string,
    input: unknown,
    signal?: AbortSignal,
  ): Promise<WorkerHostWatchSubscription<T>>;
}

interface AttachMessage {
  canvasMetrics?: ICanvasMetrics;
  element: OffscreenCanvas;
  extensions?: Record<string, unknown>;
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
  | { record: WorkerPointerRecord; requestId?: number; type: "pointer" }
  | { exportType: string; options: Record<string, unknown>; requestId?: number; type: "export" }
  | { record: WorkerWheelRecord; requestId?: number; type: "wheel" }
  | { hidden: boolean; requestId?: number; type: "visibility" }
  | { metrics: ICanvasMetrics; requestId?: number; type: "resize" };

type WorkerScope = typeof globalThis & {
  onmessage: ((event: MessageEvent<unknown>) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
};

const hostOperationTimeout = 8000;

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
      return { requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined, type };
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

function getWorkerExtensionSnapshots(engine: Engine, context: WorkerRuntimeExtensionContext): Record<string, unknown> {
  const snapshots: Record<string, unknown> = {};

  for (const extension of getWorkerRuntimeExtensions(engine)) {
    const snapshot = extension.snapshot?.(context);

    if (snapshot !== undefined) {
      snapshots[extension.id] = snapshot;
    }
  }

  return snapshots;
}

/**
 * Installs a minimal scene runtime in a dedicated module worker.
 * @param profile - optional worker-local plugin registration
 */
export function installWorkerRuntime(profile: WorkerRuntimeProfile = {}): void {
  const scope = globalThis as WorkerScope,
    engine = createEngine();

  let container: Awaited<ReturnType<Engine["load"]>> | undefined,
    extensionContext: WorkerRuntimeExtensionContext | undefined,
    attachReserved = false,
    nextHostRequestId = 0,
    nextHostSubscriptionId = 0;
  const callRequests = new Map<number, (value: unknown) => void>(),
    callErrors = new Map<number, (error: Error) => void>(),
    watchResolvers = new Map<
      number,
      {
        reject(error: Error): void;
        resolve(): void;
      }
    >(),
    watchSubscriptions = new Map<
      number,
      {
        subscription: WorkerHostWatchSubscription<unknown>;
        setCurrent(value: unknown): void;
      }
    >(),
    host: WorkerHostClient = {
      call(contract: WorkerHostContract, operation: string, input: unknown, signal?: AbortSignal): Promise<unknown> {
        if (signal?.aborted) {
          return Promise.reject(new DOMException("Host call was cancelled", "AbortError"));
        }

        const requestId = ++nextHostRequestId;

        return new Promise((resolve, reject) => {
          callRequests.set(requestId, resolve);
          callErrors.set(requestId, reject);
          const timer = setTimeout(() => {
              callRequests.delete(requestId);
              callErrors.delete(requestId);
              reject(new Error("Host call timed out"));
            }, hostOperationTimeout),
            settleResolve = resolve;

          callRequests.set(requestId, value => {
            clearTimeout(timer);
            settleResolve(value);
          });
          const settleReject = reject;

          callErrors.set(requestId, error => {
            clearTimeout(timer);
            settleReject(error);
          });
          try {
            scope.postMessage({ type: "host-call", contract, operation, input, requestId });
          } catch (error) {
            callRequests.delete(requestId);
            callErrors.delete(requestId);
            reject(error instanceof Error ? error : new Error("Host call could not be posted"));
          }
        });
      },
      watch<T>(
        contract: WorkerHostContract,
        stream: string,
        input: unknown,
        signal?: AbortSignal,
      ): Promise<WorkerHostWatchSubscription<T>> {
        if (signal?.aborted) {
          return Promise.reject(new DOMException("Host watch was cancelled", "AbortError"));
        }

        const subscriptionId = ++nextHostSubscriptionId;

        return new Promise((resolve, reject) => {
          let current: T | undefined,
            closed = false,
            settled = false;
          const rejectWatch = (error: Error): void => {
              if (settled) {
                return;
              }

              settled = true;
              clearTimeout(timer);
              signal?.removeEventListener("abort", onAbort);
              watchResolvers.delete(subscriptionId);
              watchSubscriptions.delete(subscriptionId);
              reject(error);
            },
            onAbort = (): void => {
              if (!settled) {
                rejectWatch(new DOMException("Host watch was cancelled", "AbortError"));
              }

              subscription.close();
            },
            subscription: WorkerHostWatchSubscription<T> = {
              get current(): T | undefined {
                return current;
              },
              close(): void {
                if (closed) {
                  return;
                }

                closed = true;
                clearTimeout(timer);
                signal?.removeEventListener("abort", onAbort);
                watchResolvers.delete(subscriptionId);
                watchSubscriptions.delete(subscriptionId);
                scope.postMessage({ type: "host-watch-close", subscriptionId });
              },
            },
            timer = setTimeout(() => {
              rejectWatch(new Error("Host watch timed out"));
            }, hostOperationTimeout);

          watchSubscriptions.set(subscriptionId, {
            subscription,
            setCurrent(value: unknown): void {
              if (!closed) {
                current = value as T;
              }
            },
          });
          watchResolvers.set(subscriptionId, {
            reject: error => {
              rejectWatch(error);
            },
            resolve: () => {
              if (settled) {
                return;
              }

              settled = true;
              clearTimeout(timer);
              resolve(subscription);
            },
          });

          signal?.addEventListener("abort", onAbort, { once: true });

          try {
            scope.postMessage({
              type: "host-watch",
              contract,
              stream,
              input,
              subscriptionId,
            });
          } catch (error) {
            rejectWatch(error instanceof Error ? error : new Error("Host watch could not be posted"));
          }
        });
      },
      subscribeClicks(): WorkerClickSubscription {
        const subscriptionId = ++nextHostSubscriptionId;

        return {
          id: subscriptionId,
          close(): void {
            scope.postMessage({ type: "host-click-close", subscriptionId });
          },
          query(record: WorkerPointerRecord): Promise<WorkerClickHit[]> {
            const requestId = ++nextHostRequestId;

            return new Promise((resolve, reject) => {
              callRequests.set(requestId, value => {
                if (Array.isArray(value)) {
                  resolve(value as WorkerClickHit[]);
                } else {
                  reject(new Error("Invalid worker click hit response"));
                }
              });
              callErrors.set(requestId, reject);
              try {
                scope.postMessage({ type: "host-click-query", subscriptionId, record, requestId });
              } catch (error) {
                callRequests.delete(requestId);
                callErrors.delete(requestId);
                reject(error instanceof Error ? error : new Error("Click query could not be posted"));
              }
            });
          },
        };
      },
    };

  scope.onmessage = event => {
    if (isRecord(event.data)) {
      const type = event.data["type"],
        requestId = typeof event.data["requestId"] === "number" ? event.data["requestId"] : undefined,
        subscriptionId = typeof event.data["subscriptionId"] === "number" ? event.data["subscriptionId"] : undefined;

      if (type === "host-call-result" && requestId !== undefined) {
        callRequests.get(requestId)?.(event.data["result"]);
        callRequests.delete(requestId);
        callErrors.delete(requestId);

        return;
      }

      if (type === "host-call-error" && requestId !== undefined) {
        callErrors.get(requestId)?.(
          new Error(typeof event.data["error"] === "string" ? event.data["error"] : "Host call failed"),
        );
        callRequests.delete(requestId);
        callErrors.delete(requestId);

        return;
      }

      if (type === "host-watch-initial" && subscriptionId !== undefined) {
        const watch = watchSubscriptions.get(subscriptionId);

        watch?.setCurrent(event.data["value"]);
        watchResolvers.get(subscriptionId)?.resolve();
        watchResolvers.delete(subscriptionId);

        return;
      }

      if (type === "host-watch-update" && subscriptionId !== undefined) {
        watchSubscriptions.get(subscriptionId)?.setCurrent(event.data["value"]);

        return;
      }

      if (type === "host-watch-error" && subscriptionId !== undefined) {
        watchResolvers
          .get(subscriptionId)
          ?.reject(new Error(typeof event.data["error"] === "string" ? event.data["error"] : "Host watch failed"));
        watchResolvers.delete(subscriptionId);
        watchSubscriptions.delete(subscriptionId);

        return;
      }
    }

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
          await (profile.register ? profile.register(engine, host) : undefined);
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

          extensionContext = {
            container,
            engine,
            host,
            postMessage(message: Record<string, unknown>): void {
              scope.postMessage(message);
            },
          };

          for (const extension of getWorkerRuntimeExtensions(engine)) {
            await extension.attach?.(extensionContext, message.extensions?.[extension.id]);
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
          const failedContainer = container;

          container = undefined;
          attachReserved = false;
          try {
            failedContainer?.destroy();
          } catch (cleanupError) {
            engine.getLogger().error("Error rolling back worker attach", cleanupError);
          }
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
        } else if (message.type === "visibility") {
          container.pageHidden = message.hidden;
          if (message.hidden) {
            container.pause();
          } else if (container.actualOptions.pauseOnBlur) {
            container.play(true);
          }
        } else if (message.type === "export") {
          const blob = await container.export(message.exportType, message.options);

          scope.postMessage({
            type: "ack",
            ok: true,
            blob,
            count: container.particles.count,
            ratio: container.retina.pixelRatio,
            requestId: message.requestId,
          });

          return;
        } else if (message.type === "resize") {
          await container.canvas.updateMetrics(message.metrics);
        } else if (message.type === "destroy") {
          if (extensionContext) {
            for (const extension of getWorkerRuntimeExtensions(engine)) {
              await extension.destroy?.(extensionContext);
            }
          }
          container.destroy();
          container = undefined;
          extensionContext = undefined;
          attachReserved = false;
          scope.postMessage({ type: "destroyed", remaining: engine.items.length, requestId: message.requestId });

          return;
        }

        if (extensionContext) {
          for (const extension of getWorkerRuntimeExtensions(engine)) {
            await extension.message?.(extensionContext, message.type, message);
          }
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
          extensions: extensionContext ? getWorkerExtensionSnapshots(engine, extensionContext) : undefined,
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
