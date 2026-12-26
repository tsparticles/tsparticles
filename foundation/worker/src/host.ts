import type { Container, Engine, ICanvasMetrics, ILoadParams, ILoadRequest } from "@tsparticles/engine";
import { type HostContract, type HostContractRegistry, hostContractRegistry } from "./Host/HostContractRegistry.js";
import { type WorkerHostExtension, getWorkerHostExtensions } from "./Host/WorkerHostExtensions.js";
export { defineContract, HostContractRegistry, hostContractRegistry } from "./Host/HostContractRegistry.js";
import type { CanvasMetricsSubscription } from "./Host/CanvasMetrics.js";
import { observeCanvasMetrics } from "./Host/CanvasMetrics.js";
export type {
  HostCallHandler,
  HostContract,
  HostContractSubscription,
  HostContractWatchSink,
  HostWatchHandler,
} from "./Host/HostContractRegistry.js";
export { observeCanvasMetrics } from "./Host/CanvasMetrics.js";
export type { CanvasMetricsSubscription } from "./Host/CanvasMetrics.js";
export { registerWorkerHostExtension } from "./Host/WorkerHostExtensions.js";
export type { WorkerHostExtension } from "./Host/WorkerHostExtensions.js";

const workerReplyTimeout = 8000,
  workerPreparationTimeout = 8000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function stripWorkerUnsupportedValues(value: unknown): unknown {
  if (typeof value === "function" || value === undefined) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return value.map(stripWorkerUnsupportedValues).filter(item => item !== undefined);
  }

  if (
    !isRecord(value) ||
    (typeof Blob !== "undefined" && value instanceof Blob) ||
    (typeof OffscreenCanvas !== "undefined" && value instanceof OffscreenCanvas)
  ) {
    return value;
  }

  const result: Record<string, unknown> = {};

  for (const [key, item] of Object.entries(value)) {
    const sanitized = stripWorkerUnsupportedValues(item);

    if (sanitized !== undefined) {
      result[key] = sanitized;
    }
  }

  return result;
}

function getManagedCanvas(element: ILoadParams["element"], id: string): HTMLCanvasElement {
  if (typeof HTMLElement === "undefined") {
    throw new TypeError("Managed worker scenes require an HTML canvas");
  }

  if (element instanceof HTMLCanvasElement) {
    return element;
  }

  if (
    element !== undefined &&
    "ownerDocument" in element &&
    "tagName" in element &&
    typeof element.tagName === "string" &&
    element.tagName.toLowerCase() === "canvas"
  ) {
    return element as HTMLCanvasElement;
  }

  if (element instanceof HTMLElement) {
    const existing = element.getElementsByTagName("canvas").item(0);

    if (existing) {
      return existing;
    }

    const canvas = element.ownerDocument.createElement("canvas");

    element.appendChild(canvas);

    return canvas;
  }

  const documentElement = typeof document === "undefined" ? undefined : document;

  if (!documentElement) {
    throw new TypeError("Managed worker scenes require a document");
  }

  const existing = documentElement.getElementById(id);

  if (existing instanceof HTMLCanvasElement) {
    return existing;
  }

  if (existing instanceof HTMLElement) {
    const found = existing.getElementsByTagName("canvas").item(0);

    if (found) {
      return found;
    }

    const canvas = documentElement.createElement("canvas");

    existing.appendChild(canvas);

    return canvas;
  }

  const canvas = documentElement.createElement("canvas");

  canvas.id = id;
  documentElement.body.append(canvas);

  return canvas;
}

/** Snapshot returned by a managed worker scene. */
export interface WorkerSceneSnapshot {
  readonly blob?: Blob;
  readonly count: number;
  readonly extensions?: Readonly<Record<string, unknown>>;
  readonly height: number | undefined;
  readonly ratio: number;
  readonly width: number | undefined;
}

export interface WorkerPointerRecord {
  readonly clickTime?: number;
  readonly interactionId?: number;
  readonly kind: "move" | "down" | "up" | "leave";
  readonly layoutRevision: number;
  readonly pointerId: number | undefined;
  readonly pointerType: string | undefined;
  readonly sequence: number;
  readonly tapDuration?: number;
  readonly x: number | undefined;
  readonly y: number | undefined;
}

export interface WorkerClickHit {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

export interface WorkerClickSubscription {
  readonly id: number;
  close(): void;
  query(record: WorkerPointerRecord): Promise<WorkerClickHit[]>;
}

export interface WorkerWheelRecord {
  readonly ctrlKey: boolean;
  readonly deltaY: number;
  readonly layoutRevision: number;
  readonly metaKey: boolean;
  readonly sequence: number;
  readonly x: number;
  readonly y: number;
}

export interface WorkerWheelResult {
  readonly factor: number;
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

export function normalizeCanvasPointer(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
  pixelRatio: number,
): { x: number; y: number } {
  if (!Number.isFinite(clientX) || !Number.isFinite(clientY) || !Number.isFinite(pixelRatio) || pixelRatio <= 0) {
    throw new RangeError("Pointer coordinates and pixel ratio must be finite");
  }

  const rect = canvas.getBoundingClientRect();

  return {
    x: (clientX - rect.left) * pixelRatio,
    y: (clientY - rect.top) * pixelRatio,
  };
}

export function normalizeWindowPointer(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
  pixelRatio: number,
): { x: number; y: number } {
  if (!Number.isFinite(clientX) || !Number.isFinite(clientY) || !Number.isFinite(pixelRatio) || pixelRatio <= 0) {
    throw new RangeError("Pointer coordinates and pixel ratio must be finite");
  }

  return normalizeCanvasPointer(canvas, clientX, clientY, pixelRatio);
}

/** A managed scene attached to a dedicated worker. */
export interface WorkerSceneHandle {
  readonly generation: number;
  readonly id: string;
  readonly isWorkerScene: true;
  destroy(): Promise<WorkerSceneSnapshot | undefined>;
  export(type: string, options?: Record<string, unknown>): Promise<Blob | undefined>;
  pause(): Promise<WorkerSceneSnapshot | undefined>;
  play(): Promise<WorkerSceneSnapshot | undefined>;
  updateMetrics(metrics: ICanvasMetrics): Promise<WorkerSceneSnapshot | undefined>;
  updatePointer(record: WorkerPointerRecord): Promise<WorkerSceneSnapshot | undefined>;
  updateWheel(record: WorkerWheelRecord): Promise<WorkerSceneSnapshot | undefined>;
}

/** Creates the dedicated worker used by a managed profile. */
export interface WorkerProfile {
  requirements?: readonly HostContractRequirement[];
  createWorker(): Worker;
  prepare?(params: ILoadParams): Promise<boolean>;
}

/** A provider requirement declared by a worker profile or plugin package. */
export interface HostContractRequirement {
  readonly contract: HostContract;
  readonly optionPath: string;
  readonly required: boolean;
}

export interface WorkerAudioCue {
  readonly cueId: string;
  readonly generation: number;
  readonly volume: number;
}

export interface WorkerAudioState {
  readonly muted: boolean;
  readonly ready: boolean;
  readonly state: "locked" | "muted" | "ready";
}

export interface SceneHostOptions {
  readonly engine: Engine;
  readonly profile?: WorkerProfile;
  readonly registry?: HostContractRegistry;
}

/** Returns true for a managed worker scene handle. */
export function isWorkerSceneHandle(scene: Container | WorkerSceneHandle | undefined): scene is WorkerSceneHandle {
  return scene !== undefined && "isWorkerScene" in scene && scene.isWorkerScene;
}

/**
 * Creates a page facade that routes explicitly selected worker loads.
 * @param options - engine and optional worker profile
 * @returns a scene host
 */
export function createSceneHost(options: SceneHostOptions): {
  get(id: string): Container | WorkerSceneHandle | undefined;
  load(params: ILoadParams): Promise<Container | WorkerSceneHandle | undefined>;
} {
  const engine = options.engine,
    workers = new Map<string, WorkerSceneHandle>(),
    workerHostExtensions = getWorkerHostExtensions(engine),
    continueLocal = async (request: ILoadRequest): Promise<Container | WorkerSceneHandle | undefined> => {
      const previous = workers.get(request.id),
        local = await engine.continueLoad(request);

      if (!local) {
        return local;
      }

      if (previous && workers.get(request.id) === previous) {
        try {
          await previous.destroy();
        } catch (error: unknown) {
          engine.getLogger().warning("Error retiring replaced worker scene", error);
        }
      }

      if (workers.get(request.id) === previous) {
        workers.delete(request.id);
      }

      return local;
    },
    registry = options.registry ?? hostContractRegistry;

  for (const extension of workerHostExtensions) {
    extension.register?.(registry);
  }

  return {
    get(id: string): Container | WorkerSceneHandle | undefined {
      return workers.get(id) ?? engine.items.find(item => item.id.description === id);
    },
    async load(params: ILoadParams): Promise<Container | WorkerSceneHandle | undefined> {
      const request = await engine.prepareLoad(params);

      if (!request) {
        return undefined;
      }

      if (request.selectedOptions?.worker !== true || !options.profile) {
        return continueLocal(request);
      }

      const missingRequirements = options.profile.requirements?.filter(
        requirement => requirement.required && !registry.isProvided(requirement.contract),
      );

      if (missingRequirements && missingRequirements.length > 0) {
        const requirement = missingRequirements.at(0);

        if (!requirement) {
          return continueLocal(request);
        }

        const key = `${requirement.contract.id}@${requirement.contract.major.toString()}`;

        engine
          .getLogger()
          .warning(
            `Managed worker provider ${key} is unavailable for ${requirement.optionPath}; using local rendering`,
          );

        return continueLocal({ ...request, allowCanvasTransfer: false });
      }

      if (options.profile.prepare) {
        let prepared: boolean;

        try {
          prepared = await options.profile.prepare(params);
        } catch (error) {
          engine.getLogger().warning("Managed worker preflight failed", error);

          return continueLocal(request);
        }

        if (!prepared) {
          return continueLocal(request);
        }
      }

      if (!request.isCurrent()) {
        return undefined;
      }

      const preparation = typeof AbortController === "undefined" ? undefined : new AbortController(),
        abortPreparation = (): void => preparation?.abort(),
        timer = preparation ? globalThis.setTimeout(abortPreparation, workerPreparationTimeout) : undefined,
        signal = preparation?.signal;

      request.signal?.addEventListener("abort", abortPreparation, { once: true });
      let workerOptions: { extensions: Record<string, unknown>; options: unknown } | undefined;

      try {
        let pluginOptions: unknown = stripWorkerUnsupportedValues(request.selectedOptions);
        const extensionData: Record<string, unknown> = {};

        for (const extension of workerHostExtensions) {
          if (!extension.prepare) {
            continue;
          }

          const extensionResult = await extension.prepare(params, pluginOptions, signal);

          if (extensionResult === undefined || signal?.aborted) {
            pluginOptions = undefined;

            break;
          }

          pluginOptions = extensionResult.options;

          if (extensionResult.data !== undefined) {
            extensionData[extension.id] = extensionResult.data;
          }
        }

        if (pluginOptions !== undefined && !signal?.aborted) {
          workerOptions = { extensions: extensionData, options: pluginOptions };
        }
      } catch (error) {
        if (request.isCurrent()) {
          engine.getLogger().warning("Error preparing managed worker resources", error);
        }
      } finally {
        if (!workerOptions) {
          abortPreparation();
        }
        globalThis.clearTimeout(timer);
        request.signal?.removeEventListener("abort", abortPreparation);
      }

      if (!request.isCurrent()) {
        return undefined;
      }

      if (!workerOptions) {
        return continueLocal({ ...request, allowCanvasTransfer: false });
      }

      const handle = await attachWorker(
        engine,
        options.profile,
        registry,
        request,
        workerOptions,
        workerHostExtensions,
        scene => {
          if (workers.get(scene.id) === scene) {
            workers.delete(scene.id);
          }
        },
      );

      if (isWorkerSceneHandle(handle)) {
        const previous = workers.get(handle.id);

        workers.set(handle.id, handle);

        if (previous && previous !== handle) {
          try {
            await previous.destroy();
          } catch (error: unknown) {
            engine.getLogger().warning("Error retiring replaced worker scene", error);
          }
        }
      }

      return handle;
    },
  };
}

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
    worker = profile.createWorker();
  } catch {
    return engine.continueLoad(request);
  }

  let hostBridgeActive = true;
  const hostWatches = new Map<
      number,
      {
        close(): void;
      }
    >(),
    hostCalls = new Map<number, AbortController>(),
    hostListener = (event: MessageEvent<unknown>): void => {
      if (!hostBridgeActive || !isRecord(event.data)) {
        return;
      }

      for (const extension of workerHostExtensions) {
        extension.message?.(event.data, request.id);
      }

      const type = event.data["type"];

      if (type === "host-call") {
        const requestId = event.data["requestId"],
          contract = event.data["contract"],
          operation = event.data["operation"],
          input = event.data["input"];

        if (
          typeof requestId !== "number" ||
          !isRecord(contract) ||
          typeof contract["id"] !== "string" ||
          typeof contract["major"] !== "number" ||
          typeof operation !== "string"
        ) {
          return;
        }

        const controller = new AbortController();

        hostCalls.set(requestId, controller);
        void registry
          .call({ id: contract["id"], major: contract["major"] }, operation, input, controller.signal)
          .then(result => {
            hostCalls.delete(requestId);
            if (hostBridgeActive) {
              worker.postMessage({ type: "host-call-result", requestId, result });
            }
          })
          .catch((error: unknown) => {
            hostCalls.delete(requestId);
            if (hostBridgeActive) {
              worker.postMessage({
                type: "host-call-error",
                requestId,
                error: error instanceof Error ? error.message : String(error),
              });
            }
          });
      } else if (type === "host-watch") {
        const subscriptionId = event.data["subscriptionId"],
          contract = event.data["contract"],
          stream = event.data["stream"],
          input = event.data["input"];

        if (
          typeof subscriptionId !== "number" ||
          !isRecord(contract) ||
          typeof contract["id"] !== "string" ||
          typeof contract["major"] !== "number" ||
          typeof stream !== "string"
        ) {
          return;
        }

        try {
          const subscription = registry.watch(
            { id: contract["id"], major: contract["major"] },
            stream,
            input,
            new AbortController().signal,
            value => {
              if (hostBridgeActive) {
                worker.postMessage({ type: "host-watch-initial", subscriptionId, value });
              }
            },
            value => {
              if (hostBridgeActive) {
                worker.postMessage({ type: "host-watch-update", subscriptionId, value });
              }
            },
          );

          hostWatches.set(subscriptionId, subscription);
        } catch (error) {
          worker.postMessage({
            type: "host-watch-error",
            subscriptionId,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      } else if (type === "host-watch-close") {
        const subscriptionId = event.data["subscriptionId"];

        if (typeof subscriptionId === "number") {
          hostWatches.get(subscriptionId)?.close();
          hostWatches.delete(subscriptionId);
        }
      } else if (type === "host-click-query") {
        const requestId = event.data["requestId"];

        if (typeof requestId === "number") {
          worker.postMessage({ type: "host-click-result", requestId, result: [] });
        }
      }
    };

  worker.addEventListener("message", hostListener);
  const closeHostBridge = (): void => {
    hostBridgeActive = false;
    worker.removeEventListener("message", hostListener);
    for (const [requestId, controller] of hostCalls) {
      controller.abort();
      try {
        worker.postMessage({
          type: "host-call-error",
          requestId,
          error: "Host bridge closed",
        });
      } catch {
        // The worker may already be closed; its pending call is rejected by teardown locally.
      }
    }
    hostCalls.clear();
    for (const subscription of hostWatches.values()) {
      try {
        subscription.close();
      } catch (error) {
        engine.getLogger().warning("Error closing host watch", error);
      }
    }
    hostWatches.clear();
  };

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
      type: "pause" | "play" | "resize" | "destroy" | "visibility" | "pointer" | "wheel" | "export",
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
      type: "pause" | "play" | "resize" | "destroy" | "visibility" | "pointer" | "wheel" | "export",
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

function snapshot(message: unknown): WorkerSceneSnapshot | undefined {
  if (!message || typeof message !== "object") {
    return undefined;
  }

  const record = message as Record<string, unknown>;

  if (typeof record["count"] !== "number" || typeof record["ratio"] !== "number") {
    return undefined;
  }

  return {
    blob: record["blob"] instanceof Blob ? record["blob"] : undefined,
    count: record["count"],
    extensions: isRecord(record["extensions"]) ? record["extensions"] : undefined,
    height: typeof record["height"] === "number" ? record["height"] : undefined,
    ratio: record["ratio"],
    width: typeof record["width"] === "number" ? record["width"] : undefined,
  };
}
