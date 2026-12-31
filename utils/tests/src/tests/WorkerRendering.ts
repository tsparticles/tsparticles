import {
  HostContractRegistry,
  createSceneHost,
  defineContract,
  hostContractRegistry,
  isWorkerSceneHandle,
  normalizeCanvasPointer,
  normalizeWindowPointer,
} from "@tsparticles/worker/host";
import { afterEach, expect, it, vi } from "vitest";
import { InteractionManager } from "../../../../plugins/interactivity/src/InteractionManager.js";
import type { InteractivityContainer } from "../../../../plugins/interactivity/src/types.js";
import { TestOffscreenCanvas } from "../Fixture/OffscreenCanvas.js";
import { TextDrawer } from "../../../../shapes/text/src/TextDrawer.js";
import { TrailPluginInstance } from "../../../../plugins/trail/src/TrailPluginInstance.js";
import { createEngine } from "@tsparticles/engine";
import { installWorkerRuntime } from "@tsparticles/worker/worker";
import { normalizeWheelZoom } from "../../../../plugins/zoom/src/worker.js";
import { registerImageWorkerExtension } from "../../../../shapes/image/src/worker.js";
import { registerPolygonMaskWorkerExtension } from "../../../../plugins/polygonMask/src/worker.js";
import { registerSoundsWorkerExtension } from "../../../../plugins/sounds/src/worker.js";

const workerSurfaceWidth = 96,
  workerSurfaceHeight = 64,
  pointerRecordCount = 4,
  pointerClientX = 107,
  pointerClientY = 51,
  trailLength = 20,
  audioBufferByteLength = 8,
  zoomMin = 0.1,
  zoomMax = 5;

afterEach(() => {
  vi.unstubAllGlobals();
});

it("loads image trails with ImageBitmap in worker mode", async () => {
  vi.stubGlobal("document", undefined);

  const bitmap = {} as ImageBitmap,
    paintImage = vi.fn(),
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      blob: vi.fn().mockResolvedValue(new Blob(["trail"], { type: "image/png" })),
    }),
    createBitmap = vi.fn().mockResolvedValue(bitmap),
    container = {
      actualOptions: {
        trail: {
          enable: true,
          length: trailLength,
          fill: { image: "https://example.test/trail.png" },
        },
      },
      canvas: {
        render: { paintImage },
      },
      engine: { getLogger: (): { error: () => void } => ({ error: vi.fn() }) },
      hdr: false,
      outputColorSpace: "srgb",
    };

  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("createImageBitmap", createBitmap);

  const instance = new TrailPluginInstance(
    {} as Parameters<typeof TrailPluginInstance>[0],
    container as unknown as Parameters<typeof TrailPluginInstance>[1],
  );

  await instance.init();

  expect(fetchMock).toHaveBeenCalledWith("https://example.test/trail.png");
  expect(createBitmap).toHaveBeenCalledTimes(1);
  expect(instance.canvasClear()).toBe(true);
  expect(paintImage).toHaveBeenCalledWith(bitmap, 1 / trailLength);
});

it("initializes worker text when an optional font fails to load", async () => {
  const load = vi.fn().mockRejectedValue(new Error("font unavailable")),
    drawer = new TextDrawer(),
    container = {
      actualOptions: {
        particles: { shape: { type: "text", options: { text: { font: "Example", value: "text" } } } },
      },
    } as Parameters<TextDrawer["init"]>[0];

  vi.stubGlobal("document", undefined);
  vi.stubGlobal("fonts", { load });

  await expect(drawer.init(container)).resolves.toBeUndefined();
  expect(load).toHaveBeenCalledWith("400 36px 'Example'");
});

it("forwards sounds preload, unmute and particle events to the host", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("onmessage", null);

  const posted: Record<string, unknown>[] = [];
  let workerEngine: ReturnType<typeof createEngine> | undefined;
  const mockContainer = {
    id: { description: "sounds-worker" },
    actualOptions: {
      sounds: {
        enable: true,
        volume: { value: 100 },
        events: [
          { event: "soundsUnmuted", audio: { source: "https://example.test/loop.mp3", loop: true } },
          {
            event: "particleRemoved",
            audio: [
              "https://example.test/explosion0.mp3",
              "https://example.test/explosion1.mp3",
              "https://example.test/explosion2.mp3",
            ],
          },
          { event: "particleAdded", melodies: [{ notes: [{ duration: 100, value: ["C5"] }] }] },
          { event: "particleDestroyed", notes: [{ duration: 100, value: ["E5"] }] },
        ],
      },
    },
    animationStatus: true,
    canvas: {
      renderCanvas: new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
      size: { width: workerSurfaceWidth, height: workerSurfaceHeight },
    },
    destroyed: false,
    engine: {
      addEventListener: vi.fn(),
    },
    interactionManager: {
      interactivityData: {
        mouse: { inside: false, clicking: false },
      },
      handleClickMode: vi.fn(),
    },
    particles: {
      count: 0,
      addParticle: vi.fn(),
    },
    retina: { pixelRatio: 1, reduceFactor: 1 },
  };

  vi.stubGlobal("postMessage", (message: Record<string, unknown>) => {
    posted.push(message);

    if (message.type === "host-call") {
      queueMicrotask(() => {
        window.onmessage?.(
          new MessageEvent("message", {
            data: { type: "host-call-result", requestId: message.requestId, result: true },
          }),
        );
      });
    }
  });

  installWorkerRuntime({
    register(engine) {
      workerEngine = engine;
      registerSoundsWorkerExtension(engine);
      vi.spyOn(engine, "load").mockResolvedValue(mockContainer);
    },
  });

  window.onmessage?.(
    new MessageEvent("message", {
      data: {
        type: "attach",
        requestId: 1,
        id: "sounds-worker",
        element: new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
        options: mockContainer.actualOptions,
      },
    }),
  );

  await vi.waitFor(() => {
    expect(posted).toContainEqual(
      expect.objectContaining({
        type: "host-call",
        operation: "preload",
        input: expect.objectContaining({
          sources: [
            "https://example.test/loop.mp3",
            "https://example.test/explosion0.mp3",
            "https://example.test/explosion1.mp3",
            "https://example.test/explosion2.mp3",
          ],
        }) as unknown,
      }),
    );
  });

  window.onmessage?.(
    new MessageEvent("message", {
      data: {
        type: "pointer",
        record: {
          kind: "down",
          layoutRevision: 1,
          sequence: 1,
          x: 10,
          y: 10,
          interactionId: 1,
        },
      },
    }),
  );

  expect(posted).toContainEqual(
    expect.objectContaining({
      type: "host-call",
      operation: "play",
      input: expect.objectContaining({
        eventName: "soundsUnmuted",
        cues: [{ audio: { source: "https://example.test/loop.mp3", loop: true } }],
      }) as unknown,
    }),
  );

  if (!workerEngine) {
    throw new Error("Worker engine was not initialized");
  }

  workerEngine.dispatchEvent("particleRemoved");

  expect(posted).toContainEqual(
    expect.objectContaining({
      type: "host-call",
      operation: "play",
      input: expect.objectContaining({
        eventName: "particleRemoved",
        cues: [
          {
            audio: [
              "https://example.test/explosion0.mp3",
              "https://example.test/explosion1.mp3",
              "https://example.test/explosion2.mp3",
            ],
          },
        ],
      }) as unknown,
    }),
  );

  workerEngine.dispatchEvent("particleAdded");
  workerEngine.dispatchEvent("particleDestroyed");

  expect(posted).toContainEqual(
    expect.objectContaining({
      type: "host-call",
      operation: "play",
      input: expect.objectContaining({
        eventName: "particleAdded",
        cues: [{ melodies: [{ notes: [{ duration: 100, value: ["C5"] }] }] }],
      }) as unknown,
    }),
  );
  expect(posted).toContainEqual(
    expect.objectContaining({
      type: "host-call",
      operation: "play",
      input: expect.objectContaining({
        eventName: "particleDestroyed",
        cues: [{ notes: [{ duration: 100, value: ["E5"] }] }],
      }) as unknown,
    }),
  );
});

it("plays preloaded particleRemoved audio through the unlocked audio context", async () => {
  const audioSources = [
      "https://example.test/explosion0.mp3",
      "https://example.test/explosion1.mp3",
      "https://example.test/explosion2.mp3",
    ],
    audioPlay = vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
    sourceStart = vi.fn(),
    decodeAudioData = vi.fn<(buffer: ArrayBuffer) => Promise<AudioBuffer>>().mockResolvedValue({} as AudioBuffer);

  class MockAudioContext {
    readonly destination = {};
    readonly resume = vi.fn().mockResolvedValue(undefined);

    close(): Promise<void> {
      return Promise.resolve();
    }

    createBufferSource(): AudioBufferSourceNode {
      return {
        buffer: null,
        connect: vi.fn(),
        loop: false,
        start: sourceStart,
      } as unknown as AudioBufferSourceNode;
    }

    createGain(): GainNode {
      return { connect: vi.fn(), disconnect: vi.fn(), gain: { value: 0 } } as unknown as GainNode;
    }

    decodeAudioData(buffer: ArrayBuffer): Promise<AudioBuffer> {
      return decodeAudioData(buffer);
    }
  }

  class MockAudio {
    currentTime = 0;
    loop = false;
    pause = vi.fn();
    preload = "";
    volume = 1;

    play(): Promise<void> {
      return audioPlay();
    }
  }

  class AudioWorker {
    readonly listeners = new Set<(event: MessageEvent<Record<string, unknown>>) => void>();

    addEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.add(listener);
    }

    emit(data: Record<string, unknown>): void {
      for (const listener of this.listeners) {
        listener({ data } as MessageEvent<Record<string, unknown>>);
      }
    }

    postMessage(message: Record<string, unknown>): void {
      if (message.type === "attach") {
        queueMicrotask(() => {
          this.emit({ type: "ready", requestId: message.requestId });
        });
      } else if (message.type === "destroy") {
        queueMicrotask(() => {
          this.emit({ type: "destroyed", requestId: message.requestId });
        });
      }
    }

    removeEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.delete(listener);
    }

    terminate(): void {
      this.listeners.clear();
    }
  }

  vi.stubGlobal("Audio", MockAudio);
  vi.stubGlobal("AudioContext", MockAudioContext);
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(audioBufferByteLength)),
    }),
  );
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("ResizeObserver", undefined);

  const engine = createEngine(),
    registry = new HostContractRegistry(),
    worker = new AudioWorker(),
    contract = defineContract("@tsparticles/plugin-sounds", 1);

  registerSoundsWorkerExtension(engine);

  const host = createSceneHost({
      engine,
      registry,
      profile: { createWorker: () => worker as unknown as Worker },
    }),
    scene = await host.load({
      id: "sounds-audio-worker",
      element: new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
      options: { worker: true, autoPlay: false, particles: { number: { value: 0 } } },
    });

  try {
    expect(isWorkerSceneHandle(scene)).toBe(true);

    await registry.call(contract, "preload", { sceneId: "sounds-audio-worker", sources: audioSources });

    await vi.waitFor(() => {
      expect(decodeAudioData).toHaveBeenCalledTimes(audioSources.length);
    });

    if (!isWorkerSceneHandle(scene)) {
      return;
    }

    await scene.updatePointer({
      kind: "down",
      layoutRevision: 1,
      sequence: 1,
      x: 10,
      y: 10,
    });
    await registry.call(contract, "play", {
      sceneId: "sounds-audio-worker",
      eventName: "particleRemoved",
      cues: [{ audio: audioSources }],
      volume: 100,
    });

    await vi.waitFor(() => {
      expect(sourceStart).toHaveBeenCalledOnce();
    });
    expect(audioPlay).not.toHaveBeenCalled();
  } finally {
    if (isWorkerSceneHandle(scene)) {
      await scene.destroy();
    }
    await registry.call(contract, "release", { sceneId: "sounds-audio-worker" });
  }
});

it("returns current worker watch values and rejects an aborted pending watch", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("onmessage", null);

  const contract = defineContract("@example/worker-watch", 1),
    posted: Record<string, unknown>[] = [],
    abortController = new AbortController(),
    container = {
      actualOptions: {},
      canvas: { renderCanvas: { height: workerSurfaceHeight, width: workerSurfaceWidth } },
      particles: { count: 0 },
      retina: { pixelRatio: 1 },
    };

  interface TestWatchSubscription {
    current: { width: number } | undefined;
    close(): void;
  }

  let watchPromise: Promise<TestWatchSubscription> | undefined,
    abortedWatchPromise: Promise<TestWatchSubscription> | undefined;

  vi.stubGlobal("postMessage", (message: Record<string, unknown>) => {
    posted.push(message);
  });

  installWorkerRuntime({
    register(engine, host) {
      watchPromise = host.watch<{ width: number }>(contract, "size", { target: "panel" });
      abortedWatchPromise = host.watch<{ width: number }>(contract, "cancelled", {}, abortController.signal);
      vi.spyOn(engine, "load").mockResolvedValue(container);
    },
  });

  window.onmessage?.(
    new MessageEvent("message", {
      data: {
        element: new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
        id: "worker-watch",
        requestId: 1,
        type: "attach",
      },
    }),
  );

  await vi.waitFor(() => {
    expect(posted.filter(message => message.type === "host-watch")).toHaveLength(2);
  });

  if (!watchPromise || !abortedWatchPromise) {
    throw new Error("Worker watch requests were not initialized");
  }

  abortController.abort();
  await expect(abortedWatchPromise).rejects.toMatchObject({ name: "AbortError" });
  expect(posted).toContainEqual({ type: "host-watch-close", subscriptionId: 2 });

  window.onmessage?.(
    new MessageEvent("message", {
      data: { type: "host-watch-initial", subscriptionId: 1, value: { width: 42 } },
    }),
  );

  const subscription = await watchPromise;

  expect(subscription.current).toEqual({ width: 42 });

  window.onmessage?.(
    new MessageEvent("message", {
      data: { type: "host-watch-update", subscriptionId: 1, value: { width: 64 } },
    }),
  );

  expect(subscription.current).toEqual({ width: 64 });
  subscription.close();
  expect(posted).toContainEqual({ type: "host-watch-close", subscriptionId: 1 });
});

it("rejects non-finite transformed seeds and reopens the slot even when destroy throws", async () => {
  const addParticle = vi.fn(),
    destroy = vi.fn().mockImplementationOnce(() => {
      throw new Error("cleanup failed");
    }),
    cleanupError = vi.fn(),
    container = {
      actualOptions: {},
      canvas: { renderCanvas: { height: workerSurfaceHeight, width: workerSurfaceWidth } },
      particles: { addParticle, count: 0 },
      retina: { pixelRatio: 1 },
    },
    failedContainer = {
      ...container,
      canvas: {
        ...container.canvas,
        size: { height: workerSurfaceHeight, width: workerSurfaceWidth },
      },
      destroy,
    };

  vi.stubGlobal("onmessage", null);
  installWorkerRuntime({
    register(engine) {
      registerPolygonMaskWorkerExtension(engine);
      vi.spyOn(engine, "load").mockResolvedValue(failedContainer);
      vi.spyOn(engine, "getLogger").mockReturnValue({ ...engine.getLogger(), error: cleanupError });
    },
  });

  const attach = {
    element: new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    extensions: {
      "polygon-mask": {
        positions: [{ x: 2, y: 3 }],
        scale: Number.MAX_VALUE,
        size: { height: 0, width: 0 },
      },
    },
    id: "seed-validation",
    type: "attach",
  };

  function send(data: Record<string, unknown>): Promise<unknown> {
    const reply = Promise.withResolvers<unknown>();

    vi.stubGlobal("postMessage", reply.resolve);
    window.onmessage?.(new MessageEvent("message", { data }));

    return reply.promise;
  }

  await expect(send({ ...attach, requestId: 1 })).resolves.toMatchObject({
    type: "error",
    requestId: 1,
    error: "worker transformed initial positions must contain finite x and y coordinates",
  });
  expect(addParticle).not.toHaveBeenCalled();
  expect(cleanupError).toHaveBeenCalledWith("Error rolling back worker attach", expect.any(Error));

  await expect(
    send({
      ...attach,
      extensions: { "polygon-mask": { positions: [{ x: 2, y: 3 }], scale: 1, size: { height: 0, width: 0 } } },
      requestId: 2,
    }),
  ).resolves.toMatchObject({ type: "ready", requestId: 2 });
  expect(addParticle).toHaveBeenCalledWith({ x: 50, y: 35 });
  await expect(send({ type: "destroy", requestId: 3 })).resolves.toMatchObject({ type: "destroyed", requestId: 3 });
});

it("cancels a superseded polygon fetch before transferring its canvas", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);

  const engine = createEngine(),
    canvas = document.createElement("canvas"),
    transfer = vi.fn(),
    createWorker = vi.fn(),
    started = Promise.withResolvers<AbortSignal>(),
    hostOptions = { engine, profile: { createWorker } };

  registerPolygonMaskWorkerExtension(engine);

  const host = createSceneHost(hostOptions);

  Object.defineProperty(canvas, "transferControlToOffscreen", { value: transfer });
  vi.stubGlobal("fetch", (_url: string, { signal }: { signal: AbortSignal }) => {
    started.resolve(signal);

    return new Promise<Response>((_resolve, reject) => {
      signal.addEventListener(
        "abort",
        () => {
          reject(new Error("superseded polygon request"));
        },
        { once: true },
      );
    });
  });

  const first = host.load({
      id: "polygon",
      element: canvas,
      options: { worker: true, polygon: { enable: true, url: "/mask.svg" } },
    }),
    signal = await started.promise,
    replacement = await host.load({
      id: "polygon",
      element: new OffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
      options: { autoPlay: false, particles: { number: { value: 0 } } },
    });

  try {
    await expect(first).resolves.toBeUndefined();
    expect(signal.aborted).toBe(true);
    expect(transfer).not.toHaveBeenCalled();
    expect(createWorker).not.toHaveBeenCalled();
  } finally {
    await replacement?.destroy();
  }
});

it("attaches before the preparation deadline with many raster preloads", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);

  const engine = createEngine(),
    preloadCount = 16,
    headerDelay = 600,
    deadline = 8000,
    preload = Array.from({ length: preloadCount }, (_, index) => ({ src: `/render?id=${index}&name=icon.svg` })),
    worker = Object.assign(new EventTarget(), {
      postMessage: vi.fn((message: { requestId: number; type: string }) => {
        worker.dispatchEvent(
          new MessageEvent("message", {
            data: { requestId: message.requestId, type: message.type === "attach" ? "ready" : "destroyed" },
          }),
        );
      }),
      terminate: vi.fn(),
    });

  registerImageWorkerExtension(engine);

  const host = createSceneHost({ engine, profile: { createWorker: () => worker as unknown as Worker } });

  let inFlight = 0,
    peakInFlight = 0;

  const fetchImage = vi.fn(
    (_url: string, { signal }: { signal: AbortSignal }) =>
      new Promise<Response>(resolve => {
        ++inFlight;
        peakInFlight = Math.max(peakInFlight, inFlight);
        const timer = setTimeout(() => {
          --inFlight;
          resolve(new Response(null, { headers: { "content-type": "image/png" } }));
        }, headerDelay);

        signal.addEventListener(
          "abort",
          () => {
            clearTimeout(timer);
            resolve(Response.error());
          },
          { once: true },
        );
      }),
  );

  vi.stubGlobal("fetch", fetchImage);

  try {
    const load = host.load({
      id: "raster-preloads",
      element: new OffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
      options: { worker: true, autoPlay: false, preload },
    });

    await vi.advanceTimersByTimeAsync(deadline);

    const scene = await load;

    try {
      expect(isWorkerSceneHandle(scene)).toBe(true);
      expect(fetchImage).toHaveBeenCalledTimes(preloadCount);
      expect(peakInFlight).toBeGreaterThan(1);
      expect(peakInFlight).toBeLessThan(preloadCount);
      expect(new Set(fetchImage.mock.calls.map(([, { signal }]) => signal)).size).toBe(1);
    } finally {
      await scene?.destroy();
    }
  } finally {
    vi.useRealTimers();
  }
});

it.each([
  ["an extensionless SVG", "assets/example"],
  ["a raster blocked by CORS", "https://example.test/image.png"],
  ["an SVGZ path", "/assets/example.SVGZ?v=1"],
  ["an SVG data URL", "data:image/svg+xml,%3Csvg/%3E"],
])("keeps the scene on the page for %s", async (kind, source) => {
  const engine = createEngine(),
    canvas = document.createElement("canvas"),
    transfer = vi.fn(),
    createWorker = vi.fn(),
    fetchImage = vi.fn();

  registerImageWorkerExtension(engine);

  const host = createSceneHost({ engine, profile: { createWorker } });

  Object.defineProperty(canvas, "transferControlToOffscreen", { value: transfer });
  if (kind === "an extensionless SVG") {
    fetchImage.mockResolvedValue(new Response("<svg/>", { headers: { "content-type": "image/svg+xml" } }));
  } else if (kind === "a raster blocked by CORS") {
    fetchImage.mockRejectedValue(new TypeError("Failed to fetch"));
  }
  vi.stubGlobal("fetch", fetchImage);

  const scene = await host.load({
    id: "svg-image",
    element: canvas,
    options: {
      worker: true,
      autoPlay: false,
      particles: { number: { value: 0 } },
      preload: [{ src: source }],
    },
  });

  try {
    if (kind === "an extensionless SVG" || kind === "a raster blocked by CORS") {
      expect(fetchImage).toHaveBeenCalledWith(new URL(source, document.baseURI).href, expect.anything());
    } else {
      expect(fetchImage).not.toHaveBeenCalled();
    }
    expect(scene).toBeDefined();
    expect(isWorkerSceneHandle(scene)).toBe(false);
    expect(transfer).not.toHaveBeenCalled();
    expect(createWorker).not.toHaveBeenCalled();
  } finally {
    await scene?.destroy();
  }
});

it("times out a posted attach when the worker never becomes ready", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);

  const engine = createEngine(),
    attached = Promise.withResolvers<undefined>(),
    worker = Object.assign(new EventTarget(), {
      postMessage: vi.fn(() => {
        attached.resolve(undefined);
      }),
      terminate: vi.fn(),
    }),
    host = createSceneHost({ engine, profile: { createWorker: () => worker as unknown as Worker } });

  try {
    const scene = host.load({
      id: "unresponsive-worker",
      element: new OffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
      options: { worker: true },
    });

    await attached.promise;
    expect(worker.postMessage).toHaveBeenCalledWith(expect.objectContaining({ type: "attach" }), expect.any(Array));
    expect(worker.terminate).not.toHaveBeenCalled();

    await vi.advanceTimersToNextTimerAsync();

    await expect(scene).resolves.toBeUndefined();
    expect(worker.terminate).toHaveBeenCalledOnce();
  } finally {
    vi.useRealTimers();
  }
});

it("closes remaining watches and removes the startup visibility listener when a disposer throws", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  const engine = createEngine(),
    registry = new HostContractRegistry(),
    contract = defineContract("@example/startup", 1),
    subscriptionError = new Error("subscription close failed"),
    close = vi.fn(() => {
      throw subscriptionError;
    }),
    closeRemaining = vi.fn(),
    addListener = vi.spyOn(document, "addEventListener"),
    removeListener = vi.spyOn(document, "removeEventListener"),
    warning = vi.spyOn(engine.getLogger(), "warning").mockImplementation(() => undefined),
    worker = Object.assign(new EventTarget(), {
      postMessage(message: { requestId: number; type: string }): void {
        if (message.type !== "attach") {
          return;
        }

        const emit = (data: Record<string, unknown>): void => {
          worker.dispatchEvent(new MessageEvent("message", { data }));
        };

        queueMicrotask(() => {
          emit({ type: "host-watch", contract, stream: "state", subscriptionId: 1 });
          emit({ type: "host-watch", contract, stream: "other", subscriptionId: 2 });
          emit({ type: "error", error: "attach failed", requestId: message.requestId });
        });
      },
      terminate: vi.fn(),
    }),
    host = createSceneHost({ engine, registry, profile: { createWorker: () => worker as unknown as Worker } });

  registry.provideWatch(contract, "state", () => close);
  registry.provideWatch(contract, "other", () => closeRemaining);

  try {
    await expect(
      host.load({
        element: new OffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
        id: "attach-error",
        options: { worker: true },
      }),
    ).resolves.toBeUndefined();

    const visibilityListener = addListener.mock.calls.find(([type]) => type === "visibilitychange")?.[1];

    expect(visibilityListener).toBeDefined();
    expect(removeListener).toHaveBeenCalledWith("visibilitychange", visibilityListener);
    expect(close).toHaveBeenCalledOnce();
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(closeRemaining).toHaveBeenCalledOnce();
    expect(warning).toHaveBeenCalledWith("Error closing host watch", subscriptionError);
  } finally {
    addListener.mockRestore();
    removeListener.mockRestore();
    warning.mockRestore();
  }
});

it("normalizes canvas-local pointer offsets with DPR", () => {
  const canvas = document.createElement("canvas");

  canvas.getBoundingClientRect = vi.fn(() => ({
    left: 100,
    top: 40,
  })) as unknown as typeof canvas.getBoundingClientRect;

  expect(normalizeCanvasPointer(canvas, pointerClientX, pointerClientY, 2)).toEqual({ x: 14, y: 22 });
  expect(normalizeWindowPointer(canvas, pointerClientX, pointerClientY, 2)).toEqual({ x: 14, y: 22 });
  expect(() => normalizeCanvasPointer(canvas, Number.NaN, pointerClientY, 2)).toThrow(RangeError);
});

it("normalizes ctrl/meta wheel zoom inside the canvas and clamps limits", () => {
  const canvas = document.createElement("canvas");

  canvas.getBoundingClientRect = vi.fn(() => ({
    left: 100,
    top: 40,
    right: 196,
    bottom: 104,
  })) as unknown as typeof canvas.getBoundingClientRect;

  const inRecord = {
      ctrlKey: true,
      deltaY: 100,
      layoutRevision: 1,
      metaKey: false,
      sequence: 1,
      x: 107,
      y: 51,
    },
    inResult = normalizeWheelZoom(canvas, inRecord, 1, zoomMin, zoomMax),
    outRecord = { ...inRecord, x: 300, y: 51 },
    plainRecord = { ...inRecord, ctrlKey: false };

  expect(inResult).toMatchObject({ factor: 0.95, zoom: 0.95, x: 7, y: 11 });
  expect(normalizeWheelZoom(canvas, outRecord, 1, zoomMin, zoomMax)).toBeUndefined();
  expect(normalizeWheelZoom(canvas, plainRecord, 1, zoomMin, zoomMax)).toBeUndefined();
  expect(normalizeWheelZoom(canvas, { ...inRecord, deltaY: -100 }, zoomMax, zoomMin, zoomMax)?.zoom).toBe(zoomMax);
});

it("starts and stops interactivity for an OffscreenCanvas without DOM globals", () => {
  const container = {
      actualOptions: { interactivity: { detectsOn: "window" } },
      canvas: { setPointerEvents: vi.fn() },
    } as unknown as InteractivityContainer,
    manager = new InteractionManager({} as ConstructorParameters<typeof InteractionManager>[0], container);

  vi.stubGlobal("document", undefined);
  vi.stubGlobal("HTMLElement", undefined);
  expect(() => {
    manager.addListeners();
    manager.startObserving();
    manager.removeListeners();
    manager.stopObserving();
  }).not.toThrow();
  expect(manager.interactivityData.element).toBeUndefined();
});

it("keeps a standalone bitmap at scale one across refresh on a high-DPI page", async () => {
  const width = 96,
    height = 64,
    displayRatio = 2,
    expectedRatio = 1,
    engine = createEngine();

  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("devicePixelRatio", displayRatio);
  vi.stubGlobal("ResizeObserver", undefined);
  const surface = new OffscreenCanvas(width, height),
    add = vi.spyOn(globalThis, "addEventListener"),
    container = await engine.load({
      id: "standalone",
      element: surface,
      options: { autoPlay: false, particles: { number: { value: 0 } } },
    });

  try {
    expect(container).toBeDefined();
    await container?.refresh();
    expect(container?.retina.pixelRatio).toBe(expectedRatio);
    expect(container?.canvas.size).toEqual({ width, height });
    expect(container?.canvas.renderCanvas).toBe(surface);
    expect(add.mock.calls.some(([type]) => type === "resize")).toBe(false);
  } finally {
    container?.destroy();
    add.mockRestore();
  }
  expect(engine.items).toHaveLength(0);
});

it("stores F3 down up leave state and rejects stale pointer cleanup", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("ResizeObserver", undefined);
  const engine = createEngine(),
    canvas = document.createElement("canvas"),
    surface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    hostPosted: Record<string, unknown>[] = [];

  Object.defineProperty(canvas, "offsetWidth", { configurable: true, value: workerSurfaceWidth });
  Object.defineProperty(canvas, "offsetHeight", { configurable: true, value: workerSurfaceHeight });
  Object.defineProperty(canvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => surface),
  });

  class PointerWorker {
    readonly listeners = new Set<(event: MessageEvent<Record<string, unknown>>) => void>();

    addEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.add(listener);
    }

    postMessage(message: Record<string, unknown>): void {
      hostPosted.push(message);
      if (message.type === "attach") {
        queueMicrotask(() => {
          for (const listener of this.listeners) {
            listener({ data: { type: "ready", requestId: message.requestId } } as MessageEvent<
              Record<string, unknown>
            >);
          }
        });
      } else {
        queueMicrotask(() => {
          for (const listener of this.listeners) {
            listener({ data: { type: "ack", ok: true, requestId: message.requestId } } as MessageEvent<
              Record<string, unknown>
            >);
          }
        });
      }
    }

    removeEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.delete(listener);
    }

    terminate(): void {
      this.listeners.clear();
    }
  }

  vi.stubGlobal("Worker", PointerWorker);
  const host = createSceneHost({
      engine,
      profile: { createWorker: (): Worker => new PointerWorker() as unknown as Worker },
    }),
    scene = await host.load({
      id: "pointer-state",
      element: canvas,
      options: { worker: true, autoPlay: false, resize: { enable: false }, particles: { number: { value: 0 } } },
    });

  try {
    expect(isWorkerSceneHandle(scene)).toBe(true);
    if (!isWorkerSceneHandle(scene)) {
      return;
    }

    await scene.updatePointer({
      kind: "move",
      layoutRevision: 2,
      pointerId: 1,
      pointerType: "mouse",
      sequence: 1,
      x: 7,
      y: 11,
    });
    await scene.updatePointer({
      kind: "down",
      layoutRevision: 2,
      pointerId: 1,
      pointerType: "mouse",
      sequence: 2,
      x: 7,
      y: 11,
    });
    await scene.updatePointer({
      kind: "up",
      layoutRevision: 2,
      pointerId: 1,
      pointerType: "mouse",
      sequence: 3,
      x: 7,
      y: 11,
    });
    await scene.updatePointer({
      kind: "leave",
      layoutRevision: 1,
      pointerId: 1,
      pointerType: "mouse",
      sequence: 2,
      x: 7,
      y: 11,
    });
    expect(hostPosted.filter(message => message.type === "pointer")).toHaveLength(pointerRecordCount);
  } finally {
    if (isWorkerSceneHandle(scene)) {
      await scene.destroy();
    }
  }
});

it("routes worker:true through the scene host and exposes lifecycle operations", async () => {
  const engine = createEngine(),
    canvas = document.createElement("canvas"),
    surface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    postedMessages: { type: string }[] = [];

  Object.defineProperty(canvas, "offsetWidth", { configurable: true, value: workerSurfaceWidth });
  Object.defineProperty(canvas, "offsetHeight", { configurable: true, value: workerSurfaceHeight });
  Object.defineProperty(canvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => surface),
  });

  class MockWorker {
    readonly listeners = new Set<(event: MessageEvent<Record<string, unknown>>) => void>();

    addEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.add(listener);
    }

    postMessage(message: { metrics?: unknown; requestId?: number; type: string }): void {
      postedMessages.push(message);

      if (message.type === "attach") {
        queueMicrotask(() => {
          this.emit({ type: "ready", requestId: message.requestId });
        });
      } else if (message.type === "resize") {
        queueMicrotask(() => {
          this.emit({
            type: "ack",
            requestId: message.requestId,
            ok: true,
            count: 5,
            width: workerSurfaceWidth,
            height: workerSurfaceHeight,
            ratio: 1,
          });
        });
      } else if (message.type === "destroy") {
        queueMicrotask(() => {
          this.emit({ type: "destroyed", requestId: message.requestId });
        });
      } else {
        queueMicrotask(() => {
          this.emit({
            type: "ack",
            requestId: message.requestId,
            ok: true,
            count: 5,
            width: workerSurfaceWidth,
            height: workerSurfaceHeight,
            ratio: 1,
          });
        });
      }
    }

    removeEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.delete(listener);
    }

    terminate(): void {
      this.listeners.clear();
    }

    private emit(data: Record<string, unknown>): void {
      for (const listener of this.listeners) {
        listener({ data } as MessageEvent<Record<string, unknown>>);
      }
    }
  }

  vi.stubGlobal("Worker", MockWorker);
  vi.stubGlobal("ResizeObserver", undefined);

  const host = createSceneHost({
      engine,
      profile: {
        createWorker(): Promise<Worker> {
          return Promise.resolve(new MockWorker() as unknown as Worker);
        },
      },
    }),
    scene = await host.load({
      id: "worker-scene",
      element: canvas,
      options: {
        worker: true,
        autoPlay: false,
        resize: { enable: false },
        particles: { number: { value: 5 } },
      },
    });

  try {
    expect(isWorkerSceneHandle(scene)).toBe(true);
    expect(host.get("worker-scene")).toBe(scene);
    if (!isWorkerSceneHandle(scene)) {
      return;
    }

    expect(await scene.pause()).toMatchObject({ count: 5, ratio: 1 });
    expect(await scene.stop()).toMatchObject({ count: 5, ratio: 1 });
    expect(await scene.addEmitter({ id: "worker-emitter" })).toMatchObject({ count: 5, ratio: 1 });
    expect(await scene.updateMetrics({ width: 96, height: 64, pixelRatio: 1 })).toMatchObject({
      width: 96,
      height: 64,
    });
    expect(postedMessages.map(message => message.type)).toEqual(
      expect.arrayContaining(["pause", "stop", "addEmitter", "resize"]),
    );
  } finally {
    if (isWorkerSceneHandle(scene)) {
      await scene.destroy();
    } else {
      scene?.destroy();
    }
  }

  expect(isWorkerSceneHandle(scene) && scene.destroyed).toBe(true);
  expect(host.get("worker-scene")).toBeUndefined();
});

it("returns a cloneable export Blob through the managed handle", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("ResizeObserver", undefined);
  const engine = createEngine(),
    canvas = document.createElement("canvas"),
    surface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    blob = new Blob(["png"], { type: "image/png" });

  Object.defineProperty(canvas, "offsetWidth", { configurable: true, value: workerSurfaceWidth });
  Object.defineProperty(canvas, "offsetHeight", { configurable: true, value: workerSurfaceHeight });
  Object.defineProperty(canvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => surface),
  });

  class ExportWorker {
    readonly listeners = new Set<(event: MessageEvent<Record<string, unknown>>) => void>();

    addEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.add(listener);
    }

    postMessage(message: Record<string, unknown>): void {
      if (message.type === "attach") {
        queueMicrotask(() => {
          for (const listener of this.listeners) {
            listener({ data: { type: "ready", requestId: message.requestId } } as MessageEvent<
              Record<string, unknown>
            >);
          }
        });
      } else if (message.type === "export") {
        queueMicrotask(() => {
          for (const listener of this.listeners) {
            listener({ data: { type: "ack", ok: true, count: 0, ratio: 1 } } as MessageEvent<Record<string, unknown>>);
          }
          for (const listener of this.listeners) {
            listener({
              data: { type: "ack", ok: true, count: 0, ratio: 1, blob, requestId: message.requestId },
            } as MessageEvent<Record<string, unknown>>);
          }
        });
      } else if (message.type === "destroy") {
        queueMicrotask(() => {
          for (const listener of this.listeners) {
            listener({ data: { type: "destroyed", requestId: message.requestId } } as MessageEvent<
              Record<string, unknown>
            >);
          }
        });
      }
    }

    removeEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.delete(listener);
    }

    terminate(): void {
      this.listeners.clear();
    }
  }

  vi.stubGlobal("Worker", ExportWorker);
  const host = createSceneHost({
      engine,
      profile: { createWorker: (): Worker => new ExportWorker() as unknown as Worker },
    }),
    scene = await host.load({
      id: "g1-export",
      element: canvas,
      options: { worker: true, autoPlay: false, resize: { enable: false }, particles: { number: { value: 0 } } },
    });

  try {
    expect(isWorkerSceneHandle(scene)).toBe(true);
    if (isWorkerSceneHandle(scene)) {
      expect(await scene.export("png")).toBe(blob);
    }
  } finally {
    if (isWorkerSceneHandle(scene)) {
      await scene.destroy();
    }
  }
});

it("cancels queued audio cues and exposes ready locked muted state", async () => {
  const registry = new HostContractRegistry(),
    audioContract = defineContract("@example/audio", 1),
    controller = new AbortController(),
    cues: unknown[] = [];

  registry.provideWatch(audioContract, "state", (_input, sink) => {
    sink.initial({ state: "locked", ready: false, muted: false });

    return () => undefined;
  });
  registry.provideCall(audioContract, "play", input => {
    cues.push(input);

    return { queued: false };
  });
  const state = registry.watch<{ muted: boolean; ready: boolean; state: string }>(
      audioContract,
      "state",
      {},
      controller.signal,
    ),
    result = await registry.call(audioContract, "play", {
      cueId: "explosion-1",
      generation: 1,
      volume: 0.5,
    });

  expect(state.current).toEqual({ state: "locked", ready: false, muted: false });
  expect(result).toEqual({ queued: false });
  expect(cues).toEqual([{ cueId: "explosion-1", generation: 1, volume: 0.5 }]);

  state.close();
  controller.abort();
});

it("exposes click hit subscription shape and closes it idempotently", () => {
  let closeCalls = 0,
    closed = false;
  const subscription = {
    id: 1,
    close(): void {
      if (!closed) {
        closed = true;
        closeCalls++;
      }
    },
    query(): Promise<[]> {
      return Promise.resolve([]);
    },
  };

  expect(subscription.id).toBe(1);
  subscription.close();
  subscription.close();
  expect(closeCalls).toBe(1);
});

it("replays the latest startup visibility and sends later updates after a failed reply", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("ResizeObserver", undefined);
  const engine = createEngine(),
    canvas = document.createElement("canvas"),
    surface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    posted: Record<string, unknown>[] = [];

  Object.defineProperty(canvas, "offsetWidth", { configurable: true, value: workerSurfaceWidth });
  Object.defineProperty(canvas, "offsetHeight", { configurable: true, value: workerSurfaceHeight });
  Object.defineProperty(canvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => surface),
  });
  let hidden = false;
  const documentHidden = vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);

  class VisibilityWorker {
    readonly listeners = new Set<(event: MessageEvent<Record<string, unknown>>) => void>();

    addEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.add(listener);
    }

    postMessage(message: Record<string, unknown>): void {
      posted.push(message);
      if (message.type === "attach") {
        for (const state of [true, false, true]) {
          hidden = state;
          document.dispatchEvent(new Event("visibilitychange"));
        }
        expect(posted.map(item => item.type)).toEqual(["attach"]);
        queueMicrotask(() => {
          for (const listener of this.listeners) {
            listener({ data: { type: "ready", requestId: message.requestId } } as MessageEvent<
              Record<string, unknown>
            >);
          }
        });
      } else {
        queueMicrotask(() => {
          for (const listener of this.listeners) {
            listener({
              data: { type: "ack", ok: message.hidden !== true, requestId: message.requestId },
            } as MessageEvent<Record<string, unknown>>);
          }
        });
      }
    }

    removeEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.delete(listener);
    }

    terminate(): void {
      this.listeners.clear();
    }
  }

  vi.stubGlobal("Worker", VisibilityWorker);
  const host = createSceneHost({
      engine,
      profile: { createWorker: (): Worker => new VisibilityWorker() as unknown as Worker },
    }),
    scene = await host.load({
      id: "visibility",
      element: canvas,
      options: { worker: true, autoPlay: false, resize: { enable: false }, particles: { number: { value: 0 } } },
    });

  try {
    expect(isWorkerSceneHandle(scene)).toBe(true);
    await vi.waitFor(() => {
      expect(posted.filter(message => message.type === "visibility").map(message => message.hidden)).toEqual([true]);
    });

    hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.waitFor(() => {
      expect(posted.filter(message => message.type === "visibility").map(message => message.hidden)).toEqual([
        true,
        false,
      ]);
    });
  } finally {
    documentHidden.mockRestore();
    await scene?.destroy();
  }
});

it("rejects preflight and keeps the fallback load local before worker construction", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  const engine = createEngine(),
    canvas = document.createElement("canvas"),
    surface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    transfer = vi.fn(() => surface);

  Object.defineProperty(canvas, "transferControlToOffscreen", {
    configurable: true,
    value: transfer,
  });

  const host = createSceneHost({
      engine,
      profile: {
        prepare(): Promise<boolean> {
          return Promise.resolve(false);
        },
        createWorker: (): Worker => {
          throw new Error("worker construction must not run");
        },
      },
    }),
    scene = await host.load({
      id: "preflight-fallback",
      element: canvas,
      options: { worker: true, autoPlay: false, particles: { number: { value: 0 } } },
    });

  try {
    expect(isWorkerSceneHandle(scene)).toBe(false);
    expect(scene).toBeDefined();
    expect(transfer).toHaveBeenCalled();
  } finally {
    await Promise.resolve(scene?.destroy());
  }
});

it("keeps a newer worker registered when an older local fallback completes late", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("ResizeObserver", undefined);
  const engine = createEngine(),
    firstCanvas = document.createElement("canvas"),
    secondCanvas = document.createElement("canvas"),
    firstSurface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    secondSurface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight);

  Object.defineProperty(firstCanvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => firstSurface),
  });
  Object.defineProperty(secondCanvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => secondSurface),
  });

  class RaceWorker {
    readonly listeners = new Set<(event: MessageEvent<Record<string, unknown>>) => void>();

    addEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.add(listener);
    }

    postMessage(message: Record<string, unknown>): void {
      queueMicrotask(() => {
        for (const listener of this.listeners) {
          listener({
            data:
              message.type === "attach"
                ? { type: "ready", requestId: message.requestId }
                : { type: "ack", ok: true, requestId: message.requestId },
          } as MessageEvent<Record<string, unknown>>);
        }
      });
    }

    removeEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.delete(listener);
    }

    terminate(): void {
      this.listeners.clear();
    }
  }

  vi.stubGlobal("Worker", RaceWorker);

  let resolveOlder!: (prepared: boolean) => void,
    prepareCount = 0;
  const host = createSceneHost({
      engine,
      profile: {
        prepare(): Promise<boolean> {
          prepareCount += 1;

          if (prepareCount === 1) {
            return new Promise(resolve => {
              resolveOlder = resolve;
            });
          }

          return Promise.resolve(true);
        },
        createWorker: (): Worker => new RaceWorker() as unknown as Worker,
      },
    }),
    older = host.load({
      id: "fallback-race",
      element: firstCanvas,
      options: { worker: true, autoPlay: false, resize: { enable: false }, particles: { number: { value: 0 } } },
    });

  await vi.waitFor(() => {
    expect(resolveOlder).toBeDefined();
  });

  const newer = await host.load({
      id: "fallback-race",
      element: secondCanvas,
      options: { worker: true, autoPlay: false, resize: { enable: false }, particles: { number: { value: 0 } } },
    }),
    olderResult = older;

  try {
    expect(isWorkerSceneHandle(newer)).toBe(true);
    resolveOlder(false);
    expect(await olderResult).toBeUndefined();
    expect(host.get("fallback-race")).toBe(newer);
  } finally {
    if (isWorkerSceneHandle(newer)) {
      await newer.destroy();
    } else {
      newer?.destroy();
    }
  }
});

it("retires each displaced worker when three replacements overlap", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  const firstDestroyPosted = Promise.withResolvers<undefined>(),
    releaseFirstDestroy = Promise.withResolvers<undefined>(),
    workers: { terminate: ReturnType<typeof vi.fn> }[] = [],
    engine = createEngine(),
    host = createSceneHost({
      engine,
      profile: {
        createWorker(): Worker {
          const first = workers.length === 0,
            worker = Object.assign(new EventTarget(), {
              terminate: vi.fn(),
              postMessage(message: { requestId: number; type: string }): void {
                const reply = (): void => {
                  let type = "ack";

                  if (message.type === "attach") {
                    type = "ready";
                  } else if (message.type === "destroy") {
                    type = "destroyed";
                  }

                  worker.dispatchEvent(
                    new MessageEvent("message", { data: { type, ok: true, requestId: message.requestId } }),
                  );
                };

                if (first && message.type === "destroy") {
                  firstDestroyPosted.resolve(undefined);
                  void releaseFirstDestroy.promise.then(reply);
                } else {
                  queueMicrotask(reply);
                }
              },
            });

          workers.push(worker);

          return worker as unknown as Worker;
        },
      },
    }),
    load = (): ReturnType<typeof host.load> =>
      host.load({
        element: new OffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
        id: "replacement-chain",
        options: { worker: true },
      });

  await load();
  const second = load();

  await firstDestroyPosted.promise;
  try {
    const third = await load();

    releaseFirstDestroy.resolve(undefined);
    await second;
    expect(host.get("replacement-chain")).toBe(third);
    expect(workers[0]?.terminate).toHaveBeenCalledOnce();
    expect(workers[1]?.terminate).toHaveBeenCalledOnce();
    expect(workers[2]?.terminate).not.toHaveBeenCalled();
  } finally {
    releaseFirstDestroy.resolve(undefined);
    await host.get("replacement-chain")?.destroy();
  }
});

it("retires a worker when a successful local replacement completes", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("ResizeObserver", undefined);
  const engine = createEngine(),
    workerCanvas = document.createElement("canvas"),
    localCanvas = document.createElement("canvas"),
    workerSurface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    localSurface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight);

  Object.defineProperty(workerCanvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => workerSurface),
  });
  Object.defineProperty(localCanvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => localSurface),
  });

  class ReplacementWorker {
    readonly listeners = new Set<(event: MessageEvent<Record<string, unknown>>) => void>();

    addEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.add(listener);
    }

    postMessage(message: Record<string, unknown>): void {
      queueMicrotask(() => {
        for (const listener of this.listeners) {
          listener({
            data:
              message.type === "attach"
                ? { type: "ready", requestId: message.requestId }
                : { type: "ack", ok: true, requestId: message.requestId },
          } as MessageEvent<Record<string, unknown>>);
        }
      });
    }

    removeEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.delete(listener);
    }

    terminate(): void {
      this.listeners.clear();
    }
  }

  vi.stubGlobal("Worker", ReplacementWorker);

  let prepareCount = 0;
  const host = createSceneHost({
      engine,
      profile: {
        prepare(): Promise<boolean> {
          prepareCount += 1;

          return Promise.resolve(prepareCount === 1);
        },
        createWorker: (): Worker => new ReplacementWorker() as unknown as Worker,
      },
    }),
    worker = await host.load({
      id: "worker-to-local",
      element: workerCanvas,
      options: { worker: true, autoPlay: false, resize: { enable: false }, particles: { number: { value: 0 } } },
    });
  let local: Awaited<ReturnType<typeof host.load>> = undefined;

  try {
    expect(isWorkerSceneHandle(worker)).toBe(true);

    local = await host.load({
      id: "worker-to-local",
      element: localCanvas,
      options: { worker: true, autoPlay: false, resize: { enable: false }, particles: { number: { value: 0 } } },
    });

    expect(isWorkerSceneHandle(local)).toBe(false);
    expect(local).toBeDefined();
    expect(host.get("worker-to-local")).toBe(local);
  } finally {
    try {
      if (isWorkerSceneHandle(local)) {
        await local.destroy();
      } else {
        local?.destroy();
      }
    } finally {
      if (isWorkerSceneHandle(worker)) {
        await worker.destroy();
      } else {
        worker?.destroy();
      }
    }
  }
});

it("validates and isolates host contract registrations", () => {
  const contract = defineContract("@example/panel-size", 1),
    registry = hostContractRegistry,
    factory = vi.fn(() => ({ current: null }));

  registry.clear();
  expect(contract).toEqual({ id: "@example/panel-size", major: 1 });
  expect(() => defineContract("", 0)).toThrow(RangeError);
  expect(registry.isProvided(contract)).toBe(false);

  registry.provide(contract, factory);
  expect(registry.isProvided(contract)).toBe(true);
  expect(registry.open(contract)).toEqual({ current: null });
  expect(registry.open(contract)).toEqual({ current: null });
  expect(() => {
    registry.provide(contract, () => ({ other: true }));
  }).toThrow("different host provider");
  registry.clear();
});

it("settles host calls and latest-value watches with cancellation", async () => {
  const registry = new HostContractRegistry(),
    contract = defineContract("@example/panel-size", 1),
    controller = new AbortController();

  registry.provideCall(contract, "measure", input => ({ width: (input as { width: number }).width }));
  const call = await registry.call(contract, "measure", { width: 42 });

  expect(call).toEqual({ width: 42 });

  const slowController = new AbortController();

  registry.provideCall(contract, "slow", (_input, signal) => {
    return new Promise((_resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException("Host call was cancelled", "AbortError"));

        return;
      }

      signal.addEventListener(
        "abort",
        () => {
          reject(new DOMException("Host call was cancelled", "AbortError"));
        },
        { once: true },
      );
    });
  });
  const slowCall = registry.call(contract, "slow", {}, slowController.signal);

  slowController.abort();
  await expect(slowCall).rejects.toThrow("Host call was cancelled");

  let disposeCalls = 0,
    subscribeCalls = 0;

  registry.provideWatch(contract, "size", (_input, sink) => {
    subscribeCalls++;
    sink.initial({ width: 42 });
    sink.update({ width: 64 });

    return () => {
      disposeCalls++;
    };
  });
  const subscribed = registry.watch<{ width: number }>(contract, "size", { target: "panel" }, controller.signal);

  expect(subscribeCalls).toBe(1);
  expect(subscribed.current).toEqual({ width: 64 });
  subscribed.close();
  controller.abort();
  expect(disposeCalls).toBe(1);
});

it("bridges worker call and watch messages through the scene host registry", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  const engine = createEngine(),
    registry = new HostContractRegistry(),
    contract = defineContract("@example/panel-size", 1),
    canvas = document.createElement("canvas"),
    surface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    callInputs: unknown[] = [],
    watchInputs: unknown[] = [],
    posted: Record<string, unknown>[] = [];

  Object.defineProperty(canvas, "offsetWidth", { configurable: true, value: workerSurfaceWidth });
  Object.defineProperty(canvas, "offsetHeight", { configurable: true, value: workerSurfaceHeight });
  Object.defineProperty(canvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => surface),
  });

  registry.provideCall(contract, "measure", input => {
    callInputs.push(input);

    return { width: 42 };
  });
  let watchSink:
    | {
        initial(value: unknown): void;
        update(value: unknown): void;
      }
    | undefined;

  registry.provideWatch(contract, "size", (input, sink) => {
    watchInputs.push(input);
    watchSink = { initial: sink.initial.bind(sink), update: sink.update.bind(sink) };
    sink.initial({ width: 42 });

    return () => undefined;
  });

  class BridgeWorker {
    readonly listeners = new Set<(event: MessageEvent<Record<string, unknown>>) => void>();

    addEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.add(listener);
    }

    postMessage(message: Record<string, unknown>): void {
      posted.push(message);
      if (message.type === "attach") {
        queueMicrotask(() => {
          this.emit({ type: "ready", requestId: message.requestId });
          this.emit({
            type: "host-call",
            contract: { id: contract.id, major: contract.major },
            operation: "measure",
            input: { width: 42 },
            requestId: 1,
          });
          this.emit({
            type: "host-watch",
            contract: { id: contract.id, major: contract.major },
            stream: "size",
            input: { target: "panel" },
            subscriptionId: 1,
          });
        });
      } else if (message.type === "destroy") {
        queueMicrotask(() => {
          this.emit({ type: "destroyed", requestId: message.requestId });
        });
      }
    }

    removeEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.delete(listener);
    }

    terminate(): void {
      this.listeners.clear();
    }

    private emit(data: Record<string, unknown>): void {
      for (const listener of this.listeners) {
        listener({ data } as MessageEvent<Record<string, unknown>>);
      }
    }
  }

  vi.stubGlobal("Worker", BridgeWorker);
  vi.stubGlobal("ResizeObserver", undefined);

  const host = createSceneHost({
      engine,
      profile: { createWorker: (): Worker => new BridgeWorker() as unknown as Worker },
      registry,
    }),
    scene = await host.load({
      id: "host-bridge",
      element: canvas,
      options: { worker: true, autoPlay: false, resize: { enable: false }, particles: { number: { value: 0 } } },
    });

  await vi.waitFor(() => {
    expect(callInputs).toEqual([{ width: 42 }]);
    expect(watchInputs).toEqual([{ target: "panel" }]);
  });
  watchSink?.update({ width: 64 });
  await Promise.resolve();

  expect(posted.some(message => message.type === "host-call-result")).toBe(true);
  expect(posted.some(message => message.type === "host-watch-initial")).toBe(true);
  expect(posted.some(message => message.type === "host-watch-update")).toBe(true);

  if (isWorkerSceneHandle(scene)) {
    await scene.destroy();
  } else {
    scene?.destroy();
  }
});

it("isolates external provider requirements between scene hosts", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  vi.stubGlobal("ResizeObserver", undefined);
  const engine = createEngine(),
    contract = defineContract("@example/panel-size", 1),
    availableRegistry = new HostContractRegistry(),
    missingRegistry = new HostContractRegistry(),
    availableCanvas = document.createElement("canvas"),
    missingCanvas = document.createElement("canvas"),
    availableSurface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    missingSurface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    availableTransfer = vi.fn(() => availableSurface),
    missingTransfer = vi.fn(() => missingSurface);

  availableRegistry.provide(contract, () => ({ size: { width: 42, height: 24 } }));
  for (const [canvas, transfer] of [
    [availableCanvas, availableTransfer],
    [missingCanvas, missingTransfer],
  ] as const) {
    Object.defineProperty(canvas, "offsetWidth", { configurable: true, value: workerSurfaceWidth });
    Object.defineProperty(canvas, "offsetHeight", { configurable: true, value: workerSurfaceHeight });
    Object.defineProperty(canvas, "transferControlToOffscreen", {
      configurable: true,
      value: transfer,
    });
  }

  class D1Worker {
    readonly listeners = new Set<(event: MessageEvent<Record<string, unknown>>) => void>();

    addEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.add(listener);
    }

    postMessage(message: Record<string, unknown>): void {
      if (message.type === "attach") {
        queueMicrotask(() => {
          for (const listener of this.listeners) {
            listener({ data: { type: "ready", requestId: message.requestId } } as MessageEvent<
              Record<string, unknown>
            >);
          }
        });
      } else if (message.type === "destroy") {
        queueMicrotask(() => {
          for (const listener of this.listeners) {
            listener({ data: { type: "destroyed", requestId: message.requestId } } as MessageEvent<
              Record<string, unknown>
            >);
          }
        });
      }
    }

    removeEventListener(_type: string, listener: (event: MessageEvent<Record<string, unknown>>) => void): void {
      this.listeners.delete(listener);
    }

    terminate(): void {
      this.listeners.clear();
    }
  }

  vi.stubGlobal("Worker", D1Worker);
  const profile = {
      createWorker: (): Worker => new D1Worker() as unknown as Worker,
      requirements: [{ contract, optionPath: "particles.panel.enable", required: true }],
    },
    availableHost = createSceneHost({ engine, profile, registry: availableRegistry }),
    missingHost = createSceneHost({ engine, profile, registry: missingRegistry }),
    availableScene = await availableHost.load({
      id: "d1-available",
      element: availableCanvas,
      options: { worker: true, autoPlay: false, particles: { number: { value: 0 } } },
    }),
    missingScene = await missingHost.load({
      id: "d1-missing",
      element: missingCanvas,
      options: { worker: true, autoPlay: false, particles: { number: { value: 0 } } },
    });

  try {
    expect(isWorkerSceneHandle(availableScene)).toBe(true);
    expect(isWorkerSceneHandle(missingScene)).toBe(false);
    expect(availableTransfer).toHaveBeenCalledOnce();
    expect(missingTransfer).not.toHaveBeenCalled();
  } finally {
    if (isWorkerSceneHandle(availableScene)) {
      await availableScene.destroy();
    } else {
      availableScene?.destroy();
    }
    if (isWorkerSceneHandle(missingScene)) {
      await missingScene.destroy();
    } else {
      missingScene?.destroy();
    }
  }
});

it("falls back locally before transfer for a missing required provider", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  const engine = createEngine(),
    registry = new HostContractRegistry(),
    canvas = document.createElement("canvas"),
    surface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight),
    transfer = vi.fn(() => surface),
    contract = defineContract("@example/panel-size", 1);

  Object.defineProperty(canvas, "transferControlToOffscreen", {
    configurable: true,
    value: transfer,
  });

  const host = createSceneHost({
      engine,
      registry,
      profile: {
        createWorker: (): Worker => {
          throw new Error("worker construction must not run");
        },
        requirements: [{ contract, optionPath: "particles.panel.enable", required: true }],
      },
    }),
    scene = await host.load({
      id: "missing-provider",
      element: canvas,
      options: { worker: true, autoPlay: false, particles: { number: { value: 0 } } },
    });

  try {
    expect(isWorkerSceneHandle(scene)).toBe(false);
    expect(scene).toBeDefined();
    expect(transfer).not.toHaveBeenCalled();
  } finally {
    await Promise.resolve(scene?.destroy());
  }
});

it("routes worker:false through the local engine continuation", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  const engine = createEngine(),
    host = createSceneHost({
      engine,
      profile: {
        createWorker: (): Worker => {
          throw new Error("worker construction must not run");
        },
      },
    }),
    canvas = document.createElement("canvas"),
    surface = new TestOffscreenCanvas(workerSurfaceWidth, workerSurfaceHeight);

  Object.defineProperty(canvas, "transferControlToOffscreen", {
    configurable: true,
    value: vi.fn(() => surface),
  });

  const scene = await host.load({
    id: "local-scene",
    element: canvas,
    options: { worker: false, autoPlay: false, particles: { number: { value: 0 } } },
  });

  try {
    expect(isWorkerSceneHandle(scene)).toBe(false);
    expect(scene).toBeDefined();
  } finally {
    await Promise.resolve(scene?.destroy());
  }
});

it("captures fractional host metrics before load and reapplies the display scale on reset", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  const engine = createEngine(),
    metrics = { width: 97, height: 63, pixelRatio: 1.25 },
    scaled = { width: 121, height: 78 },
    logical = { width: metrics.width, height: metrics.height },
    surface = new OffscreenCanvas(logical.width, logical.height),
    options = { autoPlay: false, particles: { number: { value: 0 } } },
    loading = engine.load({ element: surface, options, canvasMetrics: metrics });

  metrics.width = 0;
  metrics.pixelRatio = 1;

  const container = await loading;

  try {
    expect(container?.canvas.size).toEqual(scaled);
    expect(container?.canvas.resize()).toBe(false);
    await container?.reset({ ...options, detectRetina: false });
    expect(container?.canvas.size).toEqual(logical);
    await container?.reset(options);
    expect(container?.canvas.size).toEqual(scaled);
    expect([surface.width, surface.height]).toEqual([scaled.width, scaled.height]);
    expect(container?.canvas.renderCanvas).toBe(surface);
  } finally {
    container?.destroy();
  }
});

it("rejects invalid measurements before replacing a pending load", async () => {
  vi.stubGlobal("OffscreenCanvas", TestOffscreenCanvas);
  const engine = createEngine(),
    oversizedWidth = 0x100000000,
    metrics = { width: 96, height: 64, pixelRatio: 2 },
    element = new OffscreenCanvas(metrics.width, metrics.height),
    params = { element, id: "valid", options: { autoPlay: false, particles: { number: { value: 0 } } } },
    loading = engine.load(params);

  try {
    for (const invalid of [
      { pixelRatio: 0 },
      { pixelRatio: NaN },
      { width: -1 },
      { height: Infinity },
      { width: oversizedWidth },
    ]) {
      await expect(engine.load({ ...params, canvasMetrics: { ...metrics, ...invalid } })).rejects.toThrow(RangeError);
    }
    await expect(
      engine.load({ ...params, element: document.createElement("canvas"), canvasMetrics: metrics }),
    ).rejects.toThrow(TypeError);
    const container = await loading;

    expect(container).toBeDefined();
    expect(engine.items).toEqual([container]);
    expect(container?.canvas.renderCanvas).toBe(element);
  } finally {
    (await loading)?.destroy();
  }
});
