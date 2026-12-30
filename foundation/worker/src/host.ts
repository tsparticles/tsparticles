import { type CanvasMetricsSubscription, observeCanvasMetrics } from "./Host/CanvasMetrics.js";
import type { Container, Engine, ICanvasMetrics, ILoadRequest } from "@tsparticles/engine";

import type {
  SceneHostOptions,
  WorkerPointerRecord,
  WorkerProfile,
  WorkerSceneHandle,
  WorkerSceneSnapshot,
  WorkerWheelRecord,
} from "./Host/WorkerSceneTypes.js";
import { getManagedCanvas, snapshot } from "./Host/WorkerSerialization.js";
import type { HostContractRegistry } from "./Host/HostContractRegistry.js";
import type { WorkerHostExtension } from "./Host/WorkerHostExtensions.js";
import { createSceneHostFacade } from "./Host/SceneHost.js";
import { createWorkerHostBridge } from "./Host/WorkerHostBridge.js";
export { defineContract, HostContractRegistry, hostContractRegistry } from "./Host/HostContractRegistry.js";
export type {
  HostCallHandler,
  HostContract,
  HostContractSubscription,
  HostContractWatchSink,
  HostWatchHandler,
} from "./Host/HostContractRegistry.js";
export { observeCanvasMetrics };
export type { CanvasMetricsSubscription };
export { registerWorkerHostExtension } from "./Host/WorkerHostExtensions.js";
export type { WorkerHostExtension };
export { isWorkerSceneHandle, normalizeCanvasPointer, normalizeWindowPointer } from "./Host/WorkerSceneTypes.js";
export type {
  HostContractRequirement,
  SceneHostOptions,
  WorkerAudioCue,
  WorkerAudioState,
  WorkerClickHit,
  WorkerClickSubscription,
  WorkerPointerRecord,
  WorkerProfile,
  WorkerSceneHandle,
  WorkerSceneSnapshot,
  WorkerWheelRecord,
  WorkerWheelResult,
} from "./Host/WorkerSceneTypes.js";

/**
 * Creates a page facade that routes explicitly selected worker loads.
 * @param options - engine and optional worker profile
 * @returns a scene host
 */
export function createSceneHost(options: SceneHostOptions): ReturnType<typeof createSceneHostFacade> {
  return createSceneHostFacade(options, attachWorker);
}

const workerReplyTimeout = 8000;

async function attachWorker(
  engine: Engine,
  profile: WorkerProfile,
  registry: HostContractRegistry,
  request: ILoadRequest,
  workerOptions: { extensions: Record<string, unknown>; options: unknown },
  workerHostExtensions: readonly WorkerHostExtension[],
  onDestroy: (scene: WorkerSceneHandle) => void,
): Promise<Container | WorkerSceneHandle | undefined> {
  if (!request.isCurrent()) {
    return undefined;
  }

  let worker: Worker;

  try {
    worker = await profile.createWorker();
  } catch {
    return engine.continueLoad(request);
  }

  if (!request.isCurrent()) {
    worker.terminate();

    return undefined;
  }

  const closeHostBridge = createWorkerHostBridge(worker, engine, registry, workerHostExtensions, request.id);

  let active = true,
    observation: CanvasMetricsSubscription,
    surface: OffscreenCanvas,
    metrics: ICanvasMetrics,
    attached = false,
    latestMetrics: ICanvasMetrics | undefined,
    latestVisibility: boolean | undefined,
    visibilityListener: (() => void) | undefined;

  if (typeof OffscreenCanvas !== "undefined" && request.element instanceof OffscreenCanvas) {
    surface = request.element;
    metrics =
      request.canvasMetrics ??
      ({ width: surface.width, height: surface.height, pixelRatio: 1 } satisfies ICanvasMetrics);
    observation = {
      initialMetrics: { ...metrics },
      disconnect(): void {
        Reflect.deleteProperty({}, "noop");
      },
    };
  } else {
    let domSourceElement: HTMLElement | undefined;

    if (typeof HTMLElement !== "undefined" && request.element instanceof HTMLElement) {
      domSourceElement = request.element;
    }

    let canvas: HTMLCanvasElement;

    try {
      canvas = getManagedCanvas(domSourceElement ?? request.element, request.id);
    } catch {
      closeHostBridge();
      worker.terminate();

      return engine.continueLoad(request);
    }

    metrics = request.canvasMetrics ?? {
      width: canvas.offsetWidth,
      height: canvas.offsetHeight,
      pixelRatio: canvas.ownerDocument.defaultView?.devicePixelRatio ?? 1,
    };

    try {
      observation = observeCanvasMetrics(
        canvas,
        {
          enable: request.selectedOptions?.resize?.enable !== false,
          delay: request.selectedOptions?.resize?.delay ?? 0,
        },
        nextMetrics => {
          if (!attached) {
            latestMetrics = nextMetrics;

            return;
          }

          void send("resize", { metrics: nextMetrics }).catch(() => undefined);
        },
      );
    } catch (error) {
      closeHostBridge();
      if (visibilityListener) {
        document.removeEventListener("visibilitychange", visibilityListener);
        visibilityListener = undefined;
      }
      worker.terminate();
      engine.getLogger().warning("Error observing managed worker canvas", error);

      return engine.continueLoad(request);
    }

    if (!request.isCurrent()) {
      closeHostBridge();
      if (visibilityListener) {
        document.removeEventListener("visibilitychange", visibilityListener);
        visibilityListener = undefined;
      }
      worker.terminate();
      observation.disconnect();
      engine.cancelLoad(request);

      return undefined;
    }

    try {
      surface = canvas.transferControlToOffscreen();
    } catch (error) {
      closeHostBridge();
      worker.terminate();
      observation.disconnect();
      engine.getLogger().warning("Error transferring managed worker canvas", error);

      return engine.continueLoad(request);
    }
  }

  let nextRequestId = 0;
  const attachRequestId = ++nextRequestId;
  let commandQueue: Promise<void> = Promise.resolve();

  const executeSend = (
      type:
        "addEmitter" | "pause" | "play" | "resize" | "destroy" | "stop" | "visibility" | "pointer" | "wheel" | "export",
      extra: Record<string, unknown>,
      requestId: number,
    ): Promise<WorkerSceneSnapshot | undefined> =>
      new Promise((resolve, reject) => {
        if (!active) {
          resolve(undefined);

          return;
        }

        const receive = (
            event: MessageEvent<{ blob?: Blob; error?: string; ok?: boolean; requestId?: number; type?: string }>,
          ): void => {
            const message = event.data;

            if ((message.type === "ack" || message.type === "destroyed") && message.requestId === requestId) {
              globalThis.clearTimeout(timer);
              worker.removeEventListener("message", receive);
              if (message.type === "destroyed") {
                resolve(undefined);
              } else if (message.ok) {
                resolve(snapshot(event.data));
              } else {
                reject(new Error(message.error ?? "worker command failed"));
              }
            }
          },
          timer = globalThis.setTimeout(() => {
            worker.removeEventListener("message", receive);
            reject(new Error("worker reply timeout"));
          }, workerReplyTimeout);

        worker.addEventListener("message", receive);
        try {
          worker.postMessage({ type, requestId, ...extra });
        } catch (error) {
          globalThis.clearTimeout(timer);
          worker.removeEventListener("message", receive);
          reject(error instanceof Error ? error : new Error("worker command could not be posted"));
        }
      }),
    send = (
      type:
        "addEmitter" | "pause" | "play" | "resize" | "destroy" | "stop" | "visibility" | "pointer" | "wheel" | "export",
      extra: Record<string, unknown> = {},
    ): Promise<WorkerSceneSnapshot | undefined> => {
      const requestId = ++nextRequestId,
        result = commandQueue.then(() => executeSend(type, extra, requestId));

      commandQueue = result.then(
        () => undefined,
        () => undefined,
      );

      return result;
    },
    handle: WorkerSceneHandle = {
      id: request.id,
      generation: request.generation,
      isWorkerScene: true,
      get destroyed(): boolean {
        return !active;
      },
      async addEmitter(options: unknown): Promise<WorkerSceneSnapshot | undefined> {
        if (typeof options !== "object" || options === null || Array.isArray(options)) {
          throw new TypeError("Worker emitter options must be an object");
        }

        return send("addEmitter", { options });
      },
      async destroy(): Promise<WorkerSceneSnapshot | undefined> {
        if (!active) {
          return undefined;
        }

        observation.disconnect();
        if (visibilityListener) {
          document.removeEventListener("visibilitychange", visibilityListener);
          visibilityListener = undefined;
        }
        try {
          return await send("destroy");
        } finally {
          active = false;
          closeHostBridge();
          onDestroy(handle);
          worker.terminate();
          engine.cancelLoad(request);
        }
      },
      async pause(): Promise<WorkerSceneSnapshot | undefined> {
        return send("pause");
      },
      async play(): Promise<WorkerSceneSnapshot | undefined> {
        return send("play");
      },
      async stop(): Promise<WorkerSceneSnapshot | undefined> {
        return send("stop");
      },
      async updateMetrics(nextMetrics: ICanvasMetrics): Promise<WorkerSceneSnapshot | undefined> {
        return send("resize", { metrics: nextMetrics });
      },
      updatePointer(record: WorkerPointerRecord): Promise<WorkerSceneSnapshot | undefined> {
        if (!active) {
          return Promise.resolve(undefined);
        }

        for (const extension of workerHostExtensions) {
          extension.pointer?.(record, request.id);
        }

        try {
          worker.postMessage({ type: "pointer", record });
        } catch {
          // The worker is already unavailable; pointer updates are transient and should not block the scene.
        }

        return Promise.resolve(undefined);
      },
      updateWheel(record: WorkerWheelRecord): Promise<WorkerSceneSnapshot | undefined> {
        if (!active) {
          return Promise.resolve(undefined);
        }

        try {
          worker.postMessage({ type: "wheel", record });
        } catch {
          // The worker is already unavailable; wheel updates are transient and should not block the scene.
        }

        return Promise.resolve(undefined);
      },
      async export(type: string, options: Record<string, unknown> = {}): Promise<Blob | undefined> {
        const snapshot = await send("export", { exportType: type, options });

        return snapshot?.blob;
      },
    };

  if (typeof document !== "undefined") {
    visibilityListener = (): void => {
      const hidden = document.hidden;

      if (!attached) {
        latestVisibility = hidden;
      } else if (active) {
        void send("visibility", { hidden }).catch(() => undefined);
      }
    };
    document.addEventListener("visibilitychange", visibilityListener);
    if (document.hidden) {
      visibilityListener();
    }
  }

  const readyPromise: Promise<WorkerSceneHandle | undefined> = new Promise<WorkerSceneHandle | undefined>(
    (resolve, reject) => {
      let timer: ReturnType<typeof globalThis.setTimeout> | undefined;
      const cleanup = (): void => {
          globalThis.clearTimeout(timer);
          worker.removeEventListener("message", receive);
          worker.removeEventListener("error", failed);
          request.signal?.removeEventListener("abort", superseded);
        },
        teardown = (): void => {
          cleanup();
          if (visibilityListener) {
            document.removeEventListener("visibilitychange", visibilityListener);
            visibilityListener = undefined;
          }
          active = false;
          try {
            closeHostBridge();
          } catch (error) {
            engine.getLogger().warning("Error closing the managed worker bridge during attach", error);
          }
          worker.terminate();
          observation.disconnect();
          engine.cancelLoad(request);
        },
        superseded = (): void => {
          teardown();
          resolve(undefined);
        },
        failed = (event: ErrorEvent): void => {
          teardown();
          reject(new Error(event.message || "worker attach failed"));
        },
        receive = (event: MessageEvent<{ error?: string; requestId?: number; type?: string }>): void => {
          const { error, requestId, type } = event.data;

          if (requestId !== undefined && requestId !== attachRequestId) {
            return;
          }

          if (type === "error") {
            teardown();
            reject(new Error(error ?? "worker attach failed"));
          } else if (type === "ready") {
            if (!request.isCurrent()) {
              superseded();

              return;
            }

            cleanup();
            attached = true;
            if (
              latestMetrics &&
              (latestMetrics.width !== metrics.width ||
                latestMetrics.height !== metrics.height ||
                latestMetrics.pixelRatio !== metrics.pixelRatio)
            ) {
              void send("resize", { metrics: latestMetrics }).catch(() => undefined);
            }
            if (latestVisibility !== undefined) {
              void send("visibility", { hidden: latestVisibility }).catch(() => undefined);
            }
            resolve(handle);
          }
        };

      worker.addEventListener("message", receive);
      worker.addEventListener("error", failed);
      request.signal?.addEventListener("abort", superseded, { once: true });

      try {
        timer = globalThis.setTimeout(() => {
          teardown();
          reject(new Error("worker attach timeout"));
        }, workerReplyTimeout);
        worker.postMessage(
          {
            type: "attach",
            id: request.id,
            element: surface,
            canvasMetrics: metrics,
            extensions: workerOptions.extensions,
            options: workerOptions.options,
            requestId: attachRequestId,
          },
          [surface],
        );
      } catch (error) {
        teardown();
        reject(error instanceof Error ? error : new Error("worker attach could not be posted"));
      }
    },
  );

  return readyPromise.then(
    handleResult => handleResult,
    (error: unknown) => {
      engine.getLogger().warning("Error attaching managed worker scene", error);

      return undefined;
    },
  );
}
