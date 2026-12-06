import type { ICanvasMetrics, ILoadParams } from "./Core/Interfaces/ILoadParams.js";
import type { Container } from "./Core/Container/Container.js";
import type { Engine } from "./Core/Engine/Engine.js";
import type { ILoadRequest } from "./Core/Interfaces/ILoadRequest.js";
import type { IResizeEvent } from "./Options/Interfaces/IResizeEvent.js";

const workerReplyTimeout = 8000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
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

export function normalizeWheelZoom(
  canvas: HTMLCanvasElement,
  record: WorkerWheelRecord,
  currentZoom: number,
  minZoom: number,
  maxZoom: number,
): WorkerWheelResult | undefined {
  if (!record.ctrlKey && !record.metaKey) {
    return undefined;
  }

  const rect = canvas.getBoundingClientRect(),
    inside = record.x >= rect.left && record.x <= rect.right && record.y >= rect.top && record.y <= rect.bottom;

  if (!inside) {
    return undefined;
  }

  const zoomOutFactor = 0.95,
    zoomInFactor = 1.05,
    factor = record.deltaY > 0 ? zoomOutFactor : zoomInFactor,
    zoom = Math.max(minZoom, Math.min(currentZoom * factor, maxZoom)),
    pixelRatio = canvas.ownerDocument.defaultView?.devicePixelRatio ?? 1;

  return {
    factor,
    zoom,
    x: (record.x - rect.left) * pixelRatio,
    y: (record.y - rect.top) * pixelRatio,
  };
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

export interface HostContractWatchSink<T> {
  close(): void;
  initial(value: T): void;
  update(value: T): void;
}

export interface HostContractSubscription<T> {
  readonly current: T | undefined;
  close(): void;
}

export type HostCallHandler = (input: unknown, signal: AbortSignal) => unknown;

export type HostWatchHandler<T = unknown> = (
  input: unknown,
  sink: HostContractWatchSink<T>,
  signal: AbortSignal,
) => (() => void) | undefined;

/** Portable host/worker service contract descriptor. */
export interface HostContract {
  readonly id: string;
  readonly major: number;
}

/** Defines a package-qualified host/worker contract. */
export function defineContract(id: string, major: number): HostContract {
  if (!id || !Number.isInteger(major) || major <= 0) {
    throw new RangeError("A host contract requires a nonempty ID and positive integer major");
  }

  return Object.freeze({ id, major });
}

interface HostContractFactory {
  readonly contract: HostContract;
  readonly factory: (contract: HostContract) => unknown;
}

/** Registers host providers independently for each scene host. */
export class HostContractRegistry {
  readonly #calls = new Map<string, HostCallHandler>();
  readonly #factories = new Map<string, HostContractFactory>();
  readonly #watches = new Map<string, HostWatchHandler>();

  clear(): void {
    this.#factories.clear();
    this.#calls.clear();
    this.#watches.clear();
  }

  isProvided(contract: HostContract): boolean {
    return this.#factories.has(`${contract.id}@${contract.major.toString()}`);
  }

  open(contract: HostContract): unknown {
    return this.#factories.get(`${contract.id}@${contract.major.toString()}`)?.factory(contract);
  }

  provide(contract: HostContract, factory: (contract: HostContract) => unknown): void {
    const key = `${contract.id}@${contract.major.toString()}`,
      existing = this.#factories.get(key);

    if (existing && existing.factory !== factory) {
      throw new Error(`A different host provider is already registered for ${key}`);
    }

    this.#factories.set(key, { contract, factory });
  }

  provideCall(contract: HostContract, operation: string, handler: HostCallHandler): void {
    this.#calls.set(this.#operationKey(contract, operation), handler);
  }

  // eslint-disable-next-line @typescript-eslint/member-ordering
  call(
    contract: HostContract,
    operation: string,
    input: unknown,
    signal = new AbortController().signal,
  ): Promise<unknown> {
    const handler = this.#calls.get(this.#operationKey(contract, operation));

    if (!handler) {
      throw new Error(`Host operation ${contract.id}@${contract.major.toString()}/${operation} is unavailable`);
    }

    if (signal.aborted) {
      throw new DOMException("Host call was cancelled", "AbortError");
    }

    return Promise.resolve().then(() => handler(input, signal));
  }

  provideWatch<T>(contract: HostContract, stream: string, handler: HostWatchHandler<T>): void {
    this.#watches.set(this.#operationKey(contract, stream), handler);
  }

  watch<T>(
    contract: HostContract,
    stream: string,
    input: unknown,
    signal = new AbortController().signal,
    onInitial?: (value: T) => void,
    onUpdate?: (value: T) => void,
  ): HostContractSubscription<T> {
    const handler = this.#watches.get(this.#operationKey(contract, stream));

    if (!handler) {
      throw new Error(`Host stream ${contract.id}@${contract.major.toString()}/${stream} is unavailable`);
    }

    let current: T | undefined,
      closed = false;
    const controller = new AbortController(),
      sink: HostContractWatchSink<T> = {
        close(): void {
          closed = true;
          controller.abort();
        },
        initial(value: T): void {
          if (!closed) {
            current = value;
            onInitial?.(value);
          }
        },
        update(value: T): void {
          if (!closed) {
            current = value;
            onUpdate?.(value);
          }
        },
      };

    if (signal.aborted) {
      throw new DOMException("Host watch was cancelled", "AbortError");
    }

    const dispose = (handler as HostWatchHandler<T>)(input, sink, controller.signal);

    signal.addEventListener(
      "abort",
      () => {
        if (closed) {
          return;
        }

        closed = true;
        controller.abort();
        dispose?.();
      },
      { once: true },
    );

    return {
      get current(): T | undefined {
        return current;
      },
      close(): void {
        if (closed) {
          return;
        }

        closed = true;
        controller.abort();
        dispose?.();
      },
    };
  }

  #operationKey(contract: HostContract, operation: string): string {
    return `${contract.id}@${contract.major.toString()}/${operation}`;
  }
}

/** Shared host registry; profiles may also use an isolated registry instance. */
export const hostContractRegistry = new HostContractRegistry();

export interface SceneHostOptions {
  readonly engine: Engine;
  readonly profile?: WorkerProfile;
  readonly registry?: HostContractRegistry;
}

/** Returns true for a managed worker scene handle. */
export function isWorkerSceneHandle(scene: Container | WorkerSceneHandle | undefined): scene is WorkerSceneHandle {
  return scene !== undefined && "isWorkerScene" in scene && scene.isWorkerScene;
}

/** A page-owned canvas measurement subscription for one scene. */
export interface CanvasMetricsSubscription {
  /** Measurements for the initial engine load, including when live resize is disabled. */
  readonly initialMetrics: ICanvasMetrics;
  /** Stop observing this canvas and cancel any pending delivery. */
  disconnect(): void;
}

/**
 * Measures logical canvas layout in its owning window and debounces subsequent changes.
 * @param canvas - the page's canvas, before or after transfer
 * @param resize - the scene's resize policy, with delay in seconds
 * @param onChange - delivers the latest metrics to this scene
 * @returns the initial measurements and the subscription's cleanup function
 */
export function observeCanvasMetrics(
  canvas: HTMLCanvasElement,
  resize: IResizeEvent,
  onChange: (metrics: ICanvasMetrics) => void,
): CanvasMetricsSubscription {
  const view = canvas.ownerDocument.defaultView;

  if (!view) {
    throw new Error("Canvas metrics require a document with a window");
  }

  const measure = (): ICanvasMetrics => ({
      width: canvas.offsetWidth,
      height: canvas.offsetHeight,
      pixelRatio: view.devicePixelRatio,
    }),
    millisecondsPerSecond = 1000,
    delay = resize.delay * millisecondsPerSecond;
  let previous = measure(),
    active = true,
    listeningForResize = false,
    timer: number | undefined,
    observer: ResizeObserver | undefined,
    resolution: MediaQueryList | undefined;

  const schedule = (): void => {
      if (!active) {
        return;
      }

      view.clearTimeout(timer);
      timer = view.setTimeout(() => {
        timer = undefined;

        const next = measure();

        if (
          previous.width === next.width &&
          previous.height === next.height &&
          previous.pixelRatio === next.pixelRatio
        ) {
          return;
        }

        previous = next;
        onChange({ ...next });
      }, delay);
    },
    watchResolution = (): void => {
      resolution?.removeEventListener("change", resolutionChanged);
      resolution = view.matchMedia(`(resolution: ${view.devicePixelRatio}dppx)`);
      resolution.addEventListener("change", resolutionChanged);
    },
    resolutionChanged = (): void => {
      if (active) {
        watchResolution();
        schedule();
      }
    },
    disconnect = (): void => {
      if (!active) {
        return;
      }

      active = false;
      view.clearTimeout(timer);
      observer?.disconnect();
      resolution?.removeEventListener("change", resolutionChanged);
      if (listeningForResize) {
        view.removeEventListener("resize", schedule);
      }
    };

  if (resize.enable) {
    try {
      if (typeof view.ResizeObserver === "function") {
        observer = new view.ResizeObserver(schedule);
        observer.observe(canvas, { box: "border-box" });
      }

      if (typeof view.matchMedia === "function") {
        watchResolution();
      }

      if (!observer || !resolution) {
        view.addEventListener("resize", schedule);
        listeningForResize = true;
      }
    } catch (error) {
      disconnect();
      throw error;
    }
  }

  return { initialMetrics: { ...previous }, disconnect };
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
    };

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

      const registry = options.registry ?? hostContractRegistry,
        missingRequirements = options.profile.requirements?.filter(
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

      const handle = await attachWorker(engine, options.profile, registry, request, scene => {
        if (workers.get(scene.id) === scene) {
          workers.delete(scene.id);
        }
      });

      if (isWorkerSceneHandle(handle)) {
        const previous = workers.get(handle.id);

        if (previous && previous !== handle) {
          try {
            await previous.destroy();
          } catch (error: unknown) {
            engine.getLogger().warning("Error retiring replaced worker scene", error);
          }
        }

        workers.set(handle.id, handle);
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
      subscription.close();
    }
    hostWatches.clear();
  };

  let active = true,
    pending = Promise.resolve<WorkerSceneSnapshot | undefined>(undefined),
    observation: CanvasMetricsSubscription,
    surface: OffscreenCanvas,
    metrics: ICanvasMetrics,
    attached = false,
    latestMetrics: ICanvasMetrics | undefined,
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
      worker.terminate();
      engine.cancelLoad(request);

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

          pending = pending.catch(() => undefined).then(() => send("resize", { metrics: nextMetrics }));
        },
      );
    } catch (error) {
      closeHostBridge();
      if (visibilityListener) {
        document.removeEventListener("visibilitychange", visibilityListener);
        visibilityListener = undefined;
      }
      worker.terminate();
      engine.cancelLoad(request);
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
      engine.cancelLoad(request);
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

            if (
              (message.type === "ack" || message.type === "destroyed") &&
              (message.requestId === undefined || message.requestId === requestId)
            ) {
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
      if (active) {
        pending = pending.catch(() => undefined).then(() => send("visibility", { hidden: document.hidden }));
      }
    };
    document.addEventListener("visibilitychange", visibilityListener);
  }

  const readyPromise: Promise<WorkerSceneHandle | undefined> = new Promise<WorkerSceneHandle | undefined>(
    (resolve, reject) => {
      const timer = globalThis.setTimeout(() => {
          closeHostBridge();
          if (visibilityListener) {
            document.removeEventListener("visibilitychange", visibilityListener);
            visibilityListener = undefined;
          }
          worker.terminate();
          active = false;
          observation.disconnect();
          engine.cancelLoad(request);
          reject(new Error("worker attach timeout"));
        }, workerReplyTimeout),
        receive = (event: MessageEvent<{ error?: string; requestId?: number; type?: string }>): void => {
          if (
            event.data.type === "ready" &&
            (event.data.requestId === undefined || event.data.requestId === attachRequestId)
          ) {
            globalThis.clearTimeout(timer);
            worker.removeEventListener("message", receive);
            if (!request.isCurrent()) {
              closeHostBridge();
              worker.terminate();
              active = false;
              observation.disconnect();
              engine.cancelLoad(request);
              resolve(undefined);

              return;
            }

            attached = true;
            if (
              latestMetrics &&
              (latestMetrics.width !== metrics.width ||
                latestMetrics.height !== metrics.height ||
                latestMetrics.pixelRatio !== metrics.pixelRatio)
            ) {
              pending = pending.catch(() => undefined).then(() => send("resize", { metrics: latestMetrics }));
            }
            resolve(handle);
          } else if (
            event.data.type === "error" &&
            (event.data.requestId === undefined || event.data.requestId === attachRequestId)
          ) {
            globalThis.clearTimeout(timer);
            worker.removeEventListener("message", receive);
            closeHostBridge();
            worker.terminate();
            active = false;
            observation.disconnect();
            engine.cancelLoad(request);
            reject(new Error(event.data.error ?? "worker attach failed"));
          }
        };

      worker.addEventListener("message", receive);
      try {
        worker.postMessage(
          {
            type: "attach",
            id: request.id,
            element: surface,
            canvasMetrics: metrics,
            options: request.selectedOptions,
            requestId: attachRequestId,
          },
          [surface],
        );
      } catch (error) {
        globalThis.clearTimeout(timer);
        worker.removeEventListener("message", receive);
        closeHostBridge();
        worker.terminate();
        active = false;
        observation.disconnect();
        engine.cancelLoad(request);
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
    height: typeof record["height"] === "number" ? record["height"] : undefined,
    ratio: record["ratio"],
    width: typeof record["width"] === "number" ? record["width"] : undefined,
  };
}
