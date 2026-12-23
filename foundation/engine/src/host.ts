import type { ICanvasMetrics, ILoadParams } from "./Core/Interfaces/ILoadParams.js";
import type { Container } from "./Core/Container/Container.js";
import type { Engine } from "./Core/Engine/Engine.js";
import type { ILoadRequest } from "./Core/Interfaces/ILoadRequest.js";
import type { IResizeEvent } from "./Options/Interfaces/IResizeEvent.js";

const defaultPolygonSampleCount = 400,
  defaultWorkerSvgPointCount = 300,
  workerImageProbeConcurrency = 4,
  workerReplyTimeout = 8000,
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

async function prepareWorkerImageOptions(options: unknown, signal?: AbortSignal): Promise<boolean> {
  if (typeof document === "undefined") {
    return true;
  }

  const sources = new Set<string>(),
    resolveImages = (value: unknown): void => {
      if (Array.isArray(value)) {
        value.forEach(resolveImages);
      } else if (isRecord(value) && typeof value["src"] === "string" && value["src"]) {
        const source = value["src"],
          url = new URL(source, document.baseURI);

        if (!/^[a-z][a-z\d+.-]*:/iu.test(source)) {
          value["src"] = url.href;
        }
        sources.add(url.href);
      }
    },
    visit = (value: unknown): void => {
      if (Array.isArray(value)) {
        value.forEach(visit);
      } else if (isRecord(value)) {
        const shape = value["shape"];

        if (isRecord(shape) && isRecord(shape["options"])) {
          if (shape["type"] === "random") {
            delete shape["options"]["image"];
            delete shape["options"]["path"];
            delete value["preload"];
            shape["type"] = [
              "arrow",
              "cards",
              "circle",
              "clubs",
              "cog",
              "diamonds",
              "heart",
              "infinity",
              "line",
              "matrix",
              "polygon",
              "ribbon",
              "rounded-polygon",
              "rounded-rect",
              "spiral",
              "spades",
              "square",
              "squircle",
              "star",
              "text",
              "triangle",
            ];
          }

          resolveImages(shape["options"]["image"]);
          resolveImages(shape["options"]["images"]);
        }

        resolveImages(value["preload"]);
        Object.values(value).forEach(visit);
      }
    };

  visit(options);

  // SVG decoding needs the page's Image API. Reject known SVGs before starting any fetches.
  for (const source of sources) {
    if (/^data:image\/svg\+xml[;,]/iu.test(source) || /\.svgz?$/iu.test(new URL(source).pathname)) {
      return false;
    }
  }

  return new Promise<boolean>((resolve, reject) => {
    const pending = sources.values();
    let stopped = false;

    const probe = async (): Promise<void> => {
      while (!stopped && !signal?.aborted) {
        const next = pending.next();

        if (next.done) {
          return;
        }

        const response = await fetch(next.value, { signal });

        void response.body?.cancel().catch(() => undefined);

        // A failed fetch or SVG MIME type keeps the entire scene on the page.
        if (!response.ok || /^image\/svg\+xml(?:\s*;|$)/iu.test(response.headers.get("content-type") ?? "")) {
          stopped = true;
          resolve(false);

          return;
        }
      }
    };

    void Promise.all(Array.from({ length: Math.min(workerImageProbeConcurrency, sources.size) }, probe)).then(
      () => {
        resolve(!signal?.aborted);
      },
      (error: unknown) => {
        stopped = true;
        reject(error instanceof Error ? error : new Error("Image probe failed", { cause: error }));
      },
    );
  });
}

async function prepareWorkerPolygonOptions(sanitized: unknown, signal?: AbortSignal): Promise<unknown> {
  if (!isRecord(sanitized) || typeof document === "undefined" || typeof DOMParser === "undefined") {
    return sanitized;
  }

  const polygon = sanitized["polygon"];

  if (!isRecord(polygon) || typeof polygon["url"] !== "string") {
    return sanitized;
  }

  const enable = polygon["enable"],
    type = polygon["type"],
    enabled = typeof enable === "boolean" ? enable : typeof type === "string" && type !== "none";

  if (!enabled) {
    return sanitized;
  }

  try {
    const response = await fetch(polygon["url"], { signal });

    if (!response.ok) {
      return undefined;
    }

    const xml = await response.text(),
      parser = new DOMParser(),
      doc = parser.parseFromString(xml, "image/svg+xml"),
      svg = doc.getElementsByTagName("svg").item(0);

    if (!svg) {
      return undefined;
    }

    const pathElements = svg.getElementsByTagName("path"),
      paths: SVGPathElement[] = [];

    for (let i = 0; i < pathElements.length; i++) {
      const path = pathElements.item(i);

      if (path) {
        paths.push(path);
      }
    }

    if (!paths.length) {
      return undefined;
    }

    const particles = isRecord(sanitized["particles"]) ? sanitized["particles"] : undefined,
      number = particles && isRecord(particles["number"]) ? particles["number"] : undefined,
      targetCount =
        typeof number?.["value"] === "number" && Number.isFinite(number["value"])
          ? number["value"]
          : defaultPolygonSampleCount,
      endpointLengths = paths.map(path => path.getTotalLength()),
      cumulativeLengths: number[] = [],
      totalLength = endpointLengths.reduce((total, length, index) => {
        cumulativeLengths[index] = total + length;

        return cumulativeLengths[index] ?? total;
      }, 0),
      sampled: { x: number; y: number }[] = [];

    if (totalLength <= 0) {
      return undefined;
    }

    for (let i = 0; i < targetCount; i++) {
      const distance = (totalLength * i) / Math.max(1, targetCount),
        pathIndex = cumulativeLengths.findIndex(
          (endpoint, index) => distance <= endpoint && (index === 0 || distance > (cumulativeLengths[index - 1] ?? 0)),
        ),
        path = pathIndex >= 0 ? paths[pathIndex] : undefined;

      if (pathIndex < 0) {
        continue;
      }
      if (!path) {
        continue;
      }

      const before = pathIndex === 0 ? 0 : (cumulativeLengths[pathIndex - 1] ?? 0),
        point = path.getPointAtLength(Math.max(0, distance - before));

      sampled.push({ x: point.x, y: point.y });
    }

    if (!sampled.length) {
      return undefined;
    }

    if (particles && isRecord(particles["number"])) {
      particles["number"]["value"] = 0;
    }

    const width = Number.parseFloat(svg.getAttribute("width") ?? "0"),
      height = Number.parseFloat(svg.getAttribute("height") ?? "0"),
      path = `M ${sampled.map(point => `${point.x} ${point.y}`).join(" L ")}`;

    polygon["url"] = undefined;
    polygon["enable"] = false;
    polygon["data"] = {
      path,
      size: {
        height: Number.isFinite(height) ? height : 0,
        width: Number.isFinite(width) ? width : 0,
      },
    };
    sanitized["__workerInitialPositions"] = sampled;
    sanitized["__workerPolygonScale"] =
      typeof polygon["scale"] === "number" && Number.isFinite(polygon["scale"]) ? polygon["scale"] : 1;
    sanitized["__workerPolygonSize"] = {
      width: Number.isFinite(width) ? width : 0,
      height: Number.isFinite(height) ? height : 0,
    };

    return sanitized;
  } catch {
    return undefined;
  }
}

function prepareWorkerSvgInlineOptions(sanitized: unknown): unknown {
  if (!isRecord(sanitized) || typeof document === "undefined") {
    return sanitized;
  }

  const particles = isRecord(sanitized["particles"]) ? sanitized["particles"] : undefined,
    move = particles && isRecord(particles["move"]) ? particles["move"] : undefined,
    path = move && isRecord(move["path"]) ? move["path"] : undefined,
    options = isRecord(path?.["options"]) ? path["options"] : undefined,
    inline = isRecord(options?.["path"]) ? options["path"] : undefined,
    data = Array.isArray(inline?.["data"])
      ? inline["data"].filter((item): item is string => typeof item === "string")
      : [];

  if (!options || !inline || !data.length) {
    return sanitized;
  }

  try {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    svg.style.width = "0";
    svg.style.height = "0";
    svg.style.visibility = "hidden";
    document.documentElement.appendChild(svg);

    const workerPaths: { length: number; points: { x: number; y: number }[] }[] = [];

    for (const pathData of data) {
      const element = document.createElementNS("http://www.w3.org/2000/svg", "path");

      element.setAttribute("d", pathData);
      svg.appendChild(element);

      const length = element.getTotalLength();

      if (!Number.isFinite(length) || length <= 0) {
        continue;
      }

      const points: { x: number; y: number }[] = [];

      for (let i = 0; i < defaultWorkerSvgPointCount; i++) {
        const distance = (length * i) / Math.max(1, defaultWorkerSvgPointCount),
          point = element.getPointAtLength(distance);

        points.push({ x: point.x, y: point.y });
      }

      workerPaths.push({ length, points });
    }

    svg.remove();

    if (!workerPaths.length) {
      return undefined;
    }

    options["__workerSvgPaths"] = workerPaths;

    return sanitized;
  } catch {
    return undefined;
  }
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

      if (!request.isCurrent()) {
        return undefined;
      }

      const preparation = typeof AbortController === "undefined" ? undefined : new AbortController(),
        abortPreparation = (): void => preparation?.abort(),
        timer = preparation ? globalThis.setTimeout(abortPreparation, workerPreparationTimeout) : undefined,
        signal = preparation?.signal;

      request.signal?.addEventListener("abort", abortPreparation, { once: true });
      let workerOptions: { options: unknown } | undefined;

      try {
        const sanitized = stripWorkerUnsupportedValues(request.selectedOptions);

        if (await prepareWorkerImageOptions(sanitized, signal)) {
          const prepared = await prepareWorkerPolygonOptions(sanitized, signal);

          if (prepared !== undefined && !signal?.aborted) {
            const svgPrepared = prepareWorkerSvgInlineOptions(prepared);

            if (svgPrepared !== undefined && !signal?.aborted) {
              workerOptions = { options: svgPrepared };
            }
          }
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

      const handle = await attachWorker(engine, options.profile, registry, request, workerOptions.options, scene => {
        if (workers.get(scene.id) === scene) {
          workers.delete(scene.id);
        }
      });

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
  workerOptions: unknown,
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

  let hostBridgeActive = true,
    workerAudioContext: AudioContext | undefined,
    workerAudioGain: GainNode | undefined;
  const workerAudioBuffers = new Map<string, AudioBuffer>(),
    workerAudioElements = new Map<string, HTMLAudioElement>(),
    workerAudioPreloadedSources: string[] = [],
    workerAudioCueTimes = new Map<string, number>(),
    hostWatches = new Map<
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

      if (type === "worker-pointer-state") {
        if (typeof globalThis.CustomEvent === "function") {
          globalThis.dispatchEvent(
            new globalThis.CustomEvent("tsparticles-worker-pointer-state", {
              detail: {
                status: event.data["status"],
                position: event.data["position"],
                inside: event.data["inside"],
              },
            }),
          );
        }
      } else if (type === "worker-audio-preload") {
        const sourcesValue: unknown = event.data["sources"];

        if (Array.isArray(sourcesValue) && typeof AudioContext !== "undefined") {
          const sources: unknown[] = sourcesValue,
            context =
              workerAudioContext ??
              ((): AudioContext => {
                workerAudioContext = new AudioContext();

                return workerAudioContext;
              })();

          void context.resume();

          for (const sourceValue of sources) {
            if (typeof sourceValue !== "string" || workerAudioBuffers.has(sourceValue)) {
              if (typeof sourceValue === "string" && !workerAudioPreloadedSources.includes(sourceValue)) {
                workerAudioPreloadedSources.push(sourceValue);
              }
              if (typeof sourceValue === "string" && typeof Audio === "function") {
                const audioElement = workerAudioElements.get(sourceValue) ?? new Audio(sourceValue);

                audioElement.preload = "auto";
                workerAudioElements.set(sourceValue, audioElement);
              }
              continue;
            }

            if (!workerAudioPreloadedSources.includes(sourceValue)) {
              workerAudioPreloadedSources.push(sourceValue);
            }
            void fetch(sourceValue)
              .then(response => response.arrayBuffer())
              .then(buffer => context.decodeAudioData(buffer))
              .then(decoded => {
                workerAudioBuffers.set(sourceValue, decoded);
                if (typeof Audio === "function" && !workerAudioElements.has(sourceValue)) {
                  const audioElement = new Audio(sourceValue);

                  audioElement.preload = "auto";
                  workerAudioElements.set(sourceValue, audioElement);
                }
              })
              .catch((error: unknown) => {
                if (typeof globalThis.CustomEvent === "function") {
                  globalThis.dispatchEvent(
                    new globalThis.CustomEvent("tsparticles-worker-audio-error", {
                      detail: error instanceof Error ? error.message : String(error),
                    }),
                  );
                }
              });
          }
        }
      } else if (type === "worker-audio-cue") {
        const eventName = typeof event.data["eventName"] === "string" ? event.data["eventName"] : undefined;

        if (eventName === "soundsUnmuted") {
          const now = Date.now(),
            previous = workerAudioCueTimes.get(eventName),
            cueDebounceMilliseconds = 500;

          if (previous !== undefined && now - previous < cueDebounceMilliseconds) {
            return;
          }

          workerAudioCueTimes.set(eventName, now);
        }

        if (typeof globalThis.CustomEvent === "function") {
          const cueData: unknown = event.data,
            cueDetail =
              isRecord(cueData) && Array.isArray(cueData["cues"])
                ? {
                    eventName,
                    cues: cueData["cues"],
                    volume: cueData["volume"],
                  }
                : eventName;

          globalThis.dispatchEvent(
            new globalThis.CustomEvent("tsparticles-worker-audio-cue", {
              detail: cueDetail,
            }),
          );
        }
        void (async (): Promise<void> => {
          const audioDataValue: unknown = event.data;

          if (!isRecord(audioDataValue)) {
            return;
          }

          const audioData = audioDataValue,
            cuesValue: unknown = audioData["cues"];

          if (!Array.isArray(cuesValue) || typeof AudioContext === "undefined") {
            return;
          }

          const cues: unknown[] = cuesValue,
            percentScale = 100,
            defaultOctave = 4,
            semitoneUp = 1.059463,
            semitoneDown = 0.943874,
            millisecondsPerSecond = 1000,
            defaultDuration = 0.25,
            loopRepetitions = 64,
            volumeValue =
              typeof audioData["volume"] === "number"
                ? Math.max(0, Math.min(1, audioData["volume"] / percentScale))
                : 1,
            context =
              workerAudioContext ??
              ((): AudioContext => {
                workerAudioContext = new AudioContext();

                return workerAudioContext;
              })(),
            gain =
              workerAudioGain ??
              ((): GainNode => {
                workerAudioGain = context.createGain();
                workerAudioGain.connect(context.destination);

                return workerAudioGain;
              })();

          gain.gain.value = volumeValue;

          const frequencyMap: Record<string, number> = {
              C: 261.63,
              D: 293.66,
              E: 329.63,
              F: 349.23,
              G: 392,
              A: 440,
              B: 493.88,
            },
            getFrequency = (value: unknown): number | undefined => {
              if (typeof value !== "string") {
                return undefined;
              }

              const match = /^([A-G])([b#]?)(\d)$/i.exec(value);

              if (!match) {
                return undefined;
              }

              const letter = match[1],
                octaveText = match[3],
                accidental = match[2];

              if (!letter || !octaveText) {
                return undefined;
              }

              let frequency = frequencyMap[letter.toUpperCase()] ?? 0;
              const octave = Number.parseInt(octaveText, 10);

              frequency *= 2 ** (octave - defaultOctave);

              if (accidental === "#") {
                frequency *= semitoneUp;
              } else if (accidental === "b") {
                frequency *= semitoneDown;
              }

              return frequency;
            };

          await context.resume();

          for (const cue of cues) {
            let directAudioSource: string | undefined,
              directAudioLoop = false;

            if (typeof cue === "string") {
              directAudioSource = cue;
            } else if (isRecord(cue) && typeof cue["source"] === "string") {
              directAudioSource = cue["source"];
              directAudioLoop = cue["loop"] === true;
            }

            if (directAudioSource) {
              const cached = workerAudioBuffers.get(directAudioSource);

              if (cached) {
                const source = context.createBufferSource();

                source.loop = directAudioLoop;
                source.buffer = cached;
                source.connect(gain);
                source.start();
              } else if (typeof Audio === "function") {
                const audioElement = workerAudioElements.get(directAudioSource) ?? new Audio(directAudioSource);

                audioElement.loop = directAudioLoop;
                audioElement.volume = volumeValue;
                audioElement.currentTime = 0;
                workerAudioElements.set(directAudioSource, audioElement);
                void audioElement.play().catch((error: unknown) => {
                  if (typeof globalThis.CustomEvent === "function") {
                    globalThis.dispatchEvent(
                      new globalThis.CustomEvent("tsparticles-worker-audio-error", {
                        detail: error instanceof Error ? error.message : String(error),
                      }),
                    );
                  }
                });
              } else {
                void fetch(directAudioSource)
                  .then(response => response.arrayBuffer())
                  .then(buffer => context.decodeAudioData(buffer))
                  .then(decoded => {
                    workerAudioBuffers.set(directAudioSource, decoded);

                    const source = context.createBufferSource();

                    source.loop = directAudioLoop;
                    source.buffer = decoded;
                    source.connect(gain);
                    source.start();
                  })
                  .catch((error: unknown) => {
                    if (typeof globalThis.CustomEvent === "function") {
                      globalThis.dispatchEvent(
                        new globalThis.CustomEvent("tsparticles-worker-audio-error", {
                          detail: error instanceof Error ? error.message : String(error),
                        }),
                      );
                    }
                  });
              }

              continue;
            }

            if (!isRecord(cue)) {
              continue;
            }

            if (Array.isArray(cue["notes"])) {
              let offset = 0;

              for (const note of cue["notes"]) {
                if (!isRecord(note)) {
                  continue;
                }

                const duration =
                    typeof note["duration"] === "number" ? note["duration"] / millisecondsPerSecond : defaultDuration,
                  values = Array.isArray(note["value"]) ? note["value"] : [note["value"]];

                for (const value of values) {
                  const frequency = getFrequency(value);

                  if (frequency) {
                    const oscillator = context.createOscillator();

                    oscillator.type = "sine";
                    oscillator.frequency.value = frequency;
                    oscillator.connect(gain);
                    oscillator.start(context.currentTime + offset);
                    oscillator.stop(context.currentTime + offset + duration);
                  }
                }

                offset += duration;
              }
            }

            if (Array.isArray(cue["melodies"])) {
              for (const melody of cue["melodies"]) {
                if (!isRecord(melody)) {
                  continue;
                }

                const melodyNotes: unknown[] = [],
                  collectNotes = (item: unknown): void => {
                    if (!isRecord(item)) {
                      return;
                    }

                    if (Array.isArray(item["notes"])) {
                      const nestedNotes: unknown[] = item["notes"];

                      melodyNotes.push(...nestedNotes);
                    }

                    if (Array.isArray(item["melodies"])) {
                      for (const nested of item["melodies"]) {
                        collectNotes(nested);
                      }
                    }
                  };

                collectNotes(melody);

                const repetitions = melody["loop"] === true ? loopRepetitions : 1;
                let offset = 0;

                for (let repetition = 0; repetition < repetitions; repetition++) {
                  for (const note of melodyNotes) {
                    if (!isRecord(note)) {
                      continue;
                    }

                    const duration =
                        typeof note["duration"] === "number"
                          ? note["duration"] / millisecondsPerSecond
                          : defaultDuration,
                      values = Array.isArray(note["value"]) ? note["value"] : [note["value"]];

                    for (const value of values) {
                      const frequency = getFrequency(value);

                      if (frequency) {
                        const oscillator = context.createOscillator();

                        oscillator.type = "sine";
                        oscillator.frequency.value = frequency;
                        oscillator.connect(gain);
                        oscillator.start(context.currentTime + offset);
                        oscillator.stop(context.currentTime + offset + duration);
                      }
                    }

                    offset += duration;
                  }
                }
              }
            }

            const audioValue: unknown = cue["audio"];
            let audioSources: unknown[] = [];

            if (Array.isArray(audioValue)) {
              audioSources = audioValue;
            } else if (typeof audioValue === "string") {
              audioSources = [audioValue];
            }

            if (isRecord(audioValue) && typeof audioValue["source"] === "string") {
              audioSources.push(audioValue);
            }

            if (audioSources.length > 1) {
              const selectedAudio = audioSources[Math.floor(Math.random() * audioSources.length)];

              audioSources = selectedAudio === undefined ? [] : [selectedAudio];
            }

            if (audioSources.length === 0 && workerAudioPreloadedSources.length > 0) {
              continue;
            }

            for (const audioSource of audioSources) {
              let sourceUrl: string | undefined,
                loop = false;

              if (typeof audioSource === "string") {
                sourceUrl = audioSource;
              } else if (isRecord(audioSource) && typeof audioSource["source"] === "string") {
                sourceUrl = audioSource["source"];
                loop = audioSource["loop"] === true;
              }

              if (!sourceUrl) {
                continue;
              }

              const cached = workerAudioBuffers.get(sourceUrl);

              if (cached) {
                const source = context.createBufferSource();

                source.loop = loop;
                source.buffer = cached;
                source.connect(gain);
                source.start();
                continue;
              }

              if (typeof Audio === "function") {
                const audioElement = workerAudioElements.get(sourceUrl) ?? new Audio(sourceUrl);

                audioElement.loop = loop;
                audioElement.volume = volumeValue;
                audioElement.currentTime = 0;
                workerAudioElements.set(sourceUrl, audioElement);
                void audioElement
                  .play()
                  .then(() => {
                    if (typeof globalThis.CustomEvent === "function") {
                      globalThis.dispatchEvent(
                        new globalThis.CustomEvent("tsparticles-worker-audio-play", {
                          detail: sourceUrl,
                        }),
                      );
                    }
                  })
                  .catch((error: unknown) => {
                    if (typeof globalThis.CustomEvent === "function") {
                      globalThis.dispatchEvent(
                        new globalThis.CustomEvent("tsparticles-worker-audio-error", {
                          detail: error instanceof Error ? error.message : String(error),
                        }),
                      );
                    }
                  });
                continue;
              }

              void fetch(sourceUrl)
                .then(response => response.arrayBuffer())
                .then(buffer => context.decodeAudioData(buffer))
                .then(decoded => {
                  workerAudioBuffers.set(sourceUrl, decoded);

                  const source = context.createBufferSource();

                  source.loop = loop;
                  source.buffer = decoded;
                  source.connect(gain);
                  source.start();
                })
                .catch((error: unknown) => {
                  if (typeof globalThis.CustomEvent === "function") {
                    globalThis.dispatchEvent(
                      new globalThis.CustomEvent("tsparticles-worker-audio-error", {
                        detail: error instanceof Error ? error.message : String(error),
                      }),
                    );
                  }
                });
            }
          }
        })();
      } else if (type === "worker-audio-state") {
        if (typeof globalThis.CustomEvent === "function") {
          globalThis.dispatchEvent(
            new globalThis.CustomEvent("tsparticles-worker-audio-state", {
              detail: event.data["state"],
            }),
          );
        }
      } else if (type === "host-call") {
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
    if (workerAudioContext) {
      void workerAudioContext.close();
      workerAudioContext = undefined;
      workerAudioGain = undefined;
      workerAudioBuffers.clear();
      for (const audioElement of workerAudioElements.values()) {
        audioElement.pause();
        audioElement.src = "";
      }
      workerAudioElements.clear();
      workerAudioPreloadedSources.length = 0;
    }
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

        if (record.kind === "down" && workerAudioContext) {
          void workerAudioContext.resume();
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
        const initialPositions =
          isRecord(workerOptions) && Array.isArray(workerOptions["__workerInitialPositions"])
            ? workerOptions["__workerInitialPositions"]
            : undefined;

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
            initialPositions,
            options: workerOptions,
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
    height: typeof record["height"] === "number" ? record["height"] : undefined,
    ratio: record["ratio"],
    width: typeof record["width"] === "number" ? record["width"] : undefined,
  };
}
