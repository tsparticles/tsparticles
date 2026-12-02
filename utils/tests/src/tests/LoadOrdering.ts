import { type Container, type IPlugin, createEngine } from "@tsparticles/engine";
import { describe, expect, it, vi } from "vitest";
import { Engine } from "../../../../foundation/engine/src/Core/Engine/Engine.js";
import { TestWindow } from "../Fixture/Window.js";
import { createCustomCanvas } from "../Fixture/CustomCanvas.js";

const tsParticles = createEngine(),
  canvasWidth = 400,
  canvasHeight = 300,
  noParticles = 0,
  fps30 = 30,
  fps60 = 60;

let containerId = 0;

/**
 * Loads a container without particles for the given id.
 * @param id - The container id
 * @returns The load promise
 */
function loadContainer(id: string): Promise<Container | undefined> {
  return tsParticles.load({
    id,
    element: createCustomCanvas(canvasWidth, canvasHeight) as unknown as HTMLCanvasElement,
    options: { autoPlay: false, particles: { number: { value: noParticles } } },
  });
}

describe("container load ordering", () => {
  it("shares plugin initialization between concurrent callers", async () => {
    const engine = new Engine();
    let release!: () => void,
      calls = 0;
    const barrier = new Promise<void>(resolve => {
        release = resolve;
      }),
      loader = async (): Promise<void> => {
        calls++;
        await barrier;
      };

    await engine.pluginManager.register(loader);

    const first = engine.init(),
      second = engine.init();

    await Promise.resolve();
    expect(calls).to.equal(1);
    release();
    await Promise.all([first, second]);
    expect(calls).to.equal(1);
  });

  it("keeps registration open when a loader starts another initialization", async () => {
    const engine = new Engine(),
      manager = engine.pluginManager;
    let nestedInitialization: Promise<void> | undefined, initializedInsideLoader: boolean | undefined;

    await manager.register(e => {
      nestedInitialization = (e as Engine).init();
      initializedInsideLoader = manager.initialized;
    });

    await engine.init();
    await nestedInitialization;

    expect(initializedInsideLoader).toBe(false);
    expect(manager.initialized).toBe(true);
  });

  it("resolves init calls awaited by loaders and permits later scene loads", async () => {
    const engine = new Engine();
    let loaderContinued = false,
      firstLoaderEngine: Engine | undefined;

    await engine.pluginManager.register(async e => {
      firstLoaderEngine = e as Engine;
      await (e as Engine).init();
      loaderContinued = true;
    });
    await engine.pluginManager.register(e => {
      expect(e).to.equal(firstLoaderEngine);
      // This compares method identity; neither reference is called without its owning Engine.
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(e.load).to.equal(firstLoaderEngine?.load);
    });

    await engine.init();

    expect(loaderContinued).toBe(true);
    expect(engine.pluginManager.initialized).toBe(true);

    const container = await engine.load({
      element: createCustomCanvas(canvasWidth, canvasHeight) as unknown as HTMLCanvasElement,
      options: {
        autoPlay: false,
        particles: { number: { value: noParticles } },
      },
    });

    try {
      expect(container).toBeDefined();
    } finally {
      container?.destroy();
    }
  });

  it("waits for a loader registered while initialization is in flight", async () => {
    const engine = new Engine();
    let releaseInitial!: () => void,
      releaseLate!: () => void,
      markInitialFinished!: () => void,
      markLateStarted!: () => void;
    const initialGate = new Promise<void>(resolve => {
        releaseInitial = resolve;
      }),
      lateGate = new Promise<void>(resolve => {
        releaseLate = resolve;
      }),
      initialFinished = new Promise<void>(resolve => {
        markInitialFinished = resolve;
      }),
      lateStarted = new Promise<void>(resolve => {
        markLateStarted = resolve;
      });

    await engine.pluginManager.register(async () => {
      await initialGate;
      markInitialFinished();
    });

    const initialization = engine.init();

    await Promise.resolve();

    const registration = engine.pluginManager.register(async () => {
      markLateStarted();
      await lateGate;
    });

    await lateStarted;
    releaseInitial();
    await initialFinished;
    await new Promise<void>(resolve => setTimeout(resolve, 0));

    expect(engine.pluginManager.initialized).toBe(false);

    releaseLate();
    await Promise.all([initialization, registration]);

    expect(engine.pluginManager.initialized).toBe(true);
  });

  it("awaits a nested child loader without waiting on its parent", async () => {
    const engine = new Engine();
    let releaseChild!: () => void,
      markChildStarted!: () => void,
      parentFinished = false,
      childFinished = false;
    const childGate = new Promise<void>(resolve => {
        releaseChild = resolve;
      }),
      childStarted = new Promise<void>(resolve => {
        markChildStarted = resolve;
      });

    await engine.pluginManager.register(async () => {
      await engine.pluginManager.register(async () => {
        markChildStarted();
        await childGate;
        childFinished = true;
      });
      parentFinished = true;
    });

    const initialization = engine.init();

    await childStarted;

    expect(parentFinished).toBe(false);

    releaseChild();
    await initialization;

    expect(parentFinished).toBe(true);
    expect(childFinished).toBe(true);
  });

  it("shares loader rejection and retries an incomplete registration batch", async () => {
    const engine = new Engine(),
      failure = new Error("controlled loader failure");
    let attempts = 0;

    await engine.pluginManager.register(async () => {
      attempts++;
      await Promise.resolve();

      if (attempts === 1) {
        throw failure;
      }
    });

    const [first, second] = await Promise.allSettled([
      engine.init(),
      engine.init(),
    ]);

    expect(first.status).to.equal("rejected");
    expect(second.status).to.equal("rejected");

    if (first.status === "rejected" && second.status === "rejected") {
      expect(first.reason).to.equal(failure);
      expect(second.reason).to.equal(failure);
    }

    await engine.init();

    expect(attempts).to.equal(2);
  });

  it("allows a retained loader engine to retry initialization after failure", async () => {
    const engine = new Engine(),
      failure = new Error("controlled loader failure");
    let attempts = 0,
      retainedEngine: Engine | undefined;

    await engine.pluginManager.register(e => {
      retainedEngine = e;
      attempts++;

      if (attempts === 1) {
        throw failure;
      }
    });

    await expect(engine.init()).rejects.toBe(failure);

    if (!retainedEngine) {
      throw new Error("The loader engine was not retained");
    }

    await retainedEngine.init();

    expect(attempts).to.equal(2);
    expect(engine.pluginManager.initialized).toBe(true);
  });

  it("accepts plugins from registered loaders and rejects additions after initialization", async () => {
    const engine = new Engine(),
      manager = engine.pluginManager,
      plugin: IPlugin = {
        id: "registered-plugin",
        getPlugin: () => Promise.resolve({}),
        loadOptions: () => {
          // This fixture has no options.
        },
        needsPlugin: () => true,
      },
      registrationError = /TSP-1003|Registration APIs must be called before engine initialization/;

    expect(() => {
      manager.addPlugin(plugin);
    }).toThrow(registrationError);

    await manager.register(async e => {
      await Promise.resolve();
      e.pluginManager.addPlugin(plugin);
    });

    expect(manager.plugins).toEqual([]);

    await engine.init();

    expect(manager.getPlugin(plugin.id)).toBe(plugin);
    expect(() => {
      manager.addPlugin(plugin);
    }).toThrow(registrationError);
    expect(() => {
      manager.addConfig({ name: "late-config" });
    }).toThrow(registrationError);
    await expect(
      manager.register(e => {
        e.pluginManager.addPlugin(plugin);
      }),
    ).rejects.toThrow(registrationError);
    expect(() => Object.defineProperty(manager.plugins, "1", { value: plugin })).toThrow(TypeError);
    expect(manager.plugins).toEqual([plugin]);
  });

  it("prevents direct additions to the container plugin lists", async () => {
    globalThis.window = TestWindow;

    const container = await loadContainer("read-only-plugin-lists");

    try {
      if (!container) {
        throw new Error("Expected a container");
      }

      for (const plugins of [
        container.plugins,
        container.particleCreatedPlugins,
        container.particleDestroyedPlugins,
        container.particlePositionPlugins,
      ]) {
        expect(() => Object.defineProperty(plugins, "0", { value: {} })).toThrow(TypeError);
      }
    } finally {
      container?.destroy();
    }
  });

  it("keeps anonymous DOM hosts independent and reuses their identity", async () => {
    globalThis.window = TestWindow;

    const containers: Container[] = [];

    try {
      const firstElement = document.createElement("div"),
        secondElement = document.createElement("div"),
        options = {
          autoPlay: false,
          particles: { number: { value: noParticles } },
        },
        firstContainer = await tsParticles.load({
          element: firstElement,
          options,
        });

      if (firstContainer) {
        containers.push(firstContainer);
      }

      const secondContainer = await tsParticles.load({
        element: secondElement,
        options,
      });

      if (secondContainer) {
        containers.push(secondContainer);
      }

      expect(firstContainer).toBeDefined();
      expect(secondContainer).toBeDefined();
      expect(firstContainer?.id).not.toBe(secondContainer?.id);
      expect(firstElement.id).toBe("");
      expect(secondElement.id).toBe("");

      const reloaded = await tsParticles.load({
        element: firstElement,
        options,
      });

      if (reloaded) {
        containers.push(reloaded);
      }

      expect(reloaded?.id.description).toBe(firstContainer?.id.description);
      expect(firstContainer?.destroyed).toBe(true);
    } finally {
      for (const container of containers) {
        container.destroy();
      }
    }
  });

  it.each([
    { index: 3, url: "/second", fpsLimit: 60, draws: 0 },
    { index: undefined, url: "/second", fpsLimit: 30, draws: 2 },
  ])("selects the URL and the returned options once with index $index", async expected => {
    const engine = createEngine(),
      chooseSecondUrl = 0.75,
      random = vi.fn().mockReturnValueOnce(chooseSecondUrl).mockReturnValue(0),
      options = { autoPlay: false, particles: { number: { value: noParticles } } },
      fetchConfig = vi.spyOn(globalThis, "fetch").mockResolvedValue(
        Response.json([
          { ...options, fpsLimit: 30 },
          { ...options, fpsLimit: 60 },
        ]),
      );
    let drawsBeforeStart: number | undefined;

    engine.setRandom(random);
    engine.addEventListener("containerBuilt", () => {
      drawsBeforeStart = random.mock.calls.length;
    });
    try {
      const scene = await engine.load({
        id: "selected-source",
        element: document.createElement("canvas"),
        options: { ...options, fpsLimit: 1 },
        url: ["/first", "/second"],
        index: expected.index,
      });

      expect(fetchConfig).toHaveBeenCalledOnce();
      expect(fetchConfig.mock.calls[0]?.[0]).toBe(expected.url);
      expect(drawsBeforeStart).toBe(expected.draws);
      expect(scene?.actualOptions.fpsLimit).toBe(expected.fpsLimit);
    } finally {
      fetchConfig.mockRestore();
      engine.items[0]?.destroy();
    }
  });

  it.each([
    { reason: "malformed JSON", response: () => new Response("{") },
    { reason: "non-object array entry", response: () => Response.json([{}, null]) },
    { reason: "HTTP failure", response: () => new Response(null, { status: 404 }) },
  ])("selects one fallback before generating a canvas after $reason", async ({ response }) => {
    const engine = createEngine(),
      element = document.createElement("div"),
      fetchConfig = vi.spyOn(globalThis, "fetch").mockResolvedValue(response()),
      error = vi.fn(),
      options = { autoPlay: false, particles: { number: { value: noParticles } } },
      second = 0.75,
      selectedFps = 60,
      random = vi
        .fn()
        .mockImplementationOnce(() => {
          expect(element.querySelector("canvas")).toBeNull();

          return second;
        })
        .mockReturnValue(0);
    let drawsBeforeStart: number | undefined;

    engine.setLogger({ error });
    engine.setRandom(random);
    engine.addEventListener("containerBuilt", () => {
      drawsBeforeStart = random.mock.calls.length;
    });
    try {
      const scene = await engine.load({
        element,
        id: "fallback",
        url: "/unusable",
        options: [
          { ...options, fpsLimit: 30 },
          { ...options, fpsLimit: selectedFps },
        ],
      });

      expect(scene?.actualOptions.fpsLimit).toBe(selectedFps);
      expect(drawsBeforeStart).toBe(1);
      expect(error).toHaveBeenCalledOnce();
      expect(fetchConfig).toHaveBeenCalledOnce();
      expect(element.querySelector("canvas")).toBe(scene?.canvas.domElement);
    } finally {
      fetchConfig.mockRestore();
      engine.items[0]?.destroy();
    }
  });

  it("preserves an undefined selected result as default options", async () => {
    const engine = createEngine(),
      random = vi.fn().mockReturnValue(0),
      fetchConfig = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json([])),
      defaultFpsLimit = 120,
      localFpsLimit = 15;

    engine.setRandom(random);
    try {
      const request = await engine.prepareLoad({
          id: "prepared-default",
          element: document.createElement("canvas"),
          url: "/empty-array",
          options: { autoPlay: false, fpsLimit: localFpsLimit, particles: { number: { value: noParticles } } },
        }),
        draws = random.mock.calls.length,
        scene = request ? await engine.continueLoad(request) : undefined;

      expect(request?.selectedOptions).toBeUndefined();
      expect(fetchConfig).toHaveBeenCalledOnce();
      expect(random).toHaveBeenCalledTimes(draws);
      expect(scene).toBeDefined();
      expect(scene?.actualOptions.fpsLimit).toBe(defaultFpsLimit);
      expect(engine.items).toEqual([scene]);
    } finally {
      fetchConfig.mockRestore();
      engine.items[0]?.destroy();
    }
  });

  it("continues a selected URL array locally without repeating fetch or selection", async () => {
    const engine = createEngine(),
      random = vi.fn().mockReturnValueOnce(0).mockReturnValue(0),
      options = { autoPlay: false, particles: { number: { value: noParticles } } },
      fetchConfig = vi.spyOn(globalThis, "fetch").mockResolvedValue(
        Response.json([
          { ...options, fpsLimit: 30 },
          { ...options, fpsLimit: 60 },
        ]),
      );

    engine.setRandom(random);
    try {
      const request = await engine.prepareLoad({
          id: "prepared-url",
          element: document.createElement("canvas"),
          url: "/prepared",
        }),
        draws = random.mock.calls.length,
        scene = request ? await engine.continueLoad(request) : undefined;

      expect(fetchConfig).toHaveBeenCalledOnce();
      expect(random).toHaveBeenCalledTimes(draws);
      expect(scene?.actualOptions.fpsLimit).toBe(fps30);
      expect(engine.items).toEqual([scene]);
    } finally {
      fetchConfig.mockRestore();
      engine.items[0]?.destroy();
    }
  });

  it("continues a local fallback array with the baseline random stream", async () => {
    const engine = createEngine(),
      random = vi.fn().mockReturnValueOnce(0).mockReturnValue(0),
      options = { autoPlay: false, particles: { number: { value: noParticles } } },
      fetchConfig = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{", { status: 200 }));

    engine.setRandom(random);
    try {
      const request = await engine.prepareLoad({
          id: "prepared-fallback",
          element: document.createElement("canvas"),
          url: "/invalid",
          options: [
            { ...options, fpsLimit: 30 },
            { ...options, fpsLimit: 60 },
          ],
        }),
        draws = random.mock.calls.length,
        scene = request ? await engine.continueLoad(request) : undefined;

      expect(fetchConfig).toHaveBeenCalledOnce();
      expect(random).toHaveBeenCalledTimes(draws);
      expect(scene?.actualOptions.fpsLimit).toBe(fps30);
      expect(engine.items).toEqual([scene]);
    } finally {
      fetchConfig.mockRestore();
      engine.items[0]?.destroy();
    }
  });

  it("shares one generation and only transfers the surviving same-ID load", async () => {
    const engine = createEngine(),
      oldCanvas = document.createElement("canvas"),
      transfer = vi.spyOn(oldCanvas, "transferControlToOffscreen"),
      newerCanvas = document.createElement("canvas"),
      newerTransfer = vi.spyOn(newerCanvas, "transferControlToOffscreen"),
      entered = Promise.withResolvers<RequestInit["signal"]>(),
      replies = [
        Promise.withResolvers<Response>(),
        Promise.withResolvers<Response>(),
      ],
      fetchConfig = vi
        .spyOn(globalThis, "fetch")
        .mockImplementationOnce((_input, init) => {
          entered.resolve(init?.signal);

          return replies[0].promise;
        })
        .mockImplementationOnce(() => replies[1].promise),
      random = vi.fn().mockReturnValue(0),
      options = { autoPlay: false, particles: { number: { value: noParticles } } };

    engine.setRandom(random);
    try {
      const olderPromise = engine.prepareLoad({
          id: "prepared-race",
          element: oldCanvas,
          url: "/old",
          options,
        }),
        signal = await entered.promise,
        newerRequestPromise = engine.prepareLoad({
          id: "prepared-race",
          element: newerCanvas,
          url: "/new",
          options,
        });

      expect(signal?.aborted).toBe(true);
      replies[1].resolve(Response.json([{ ...options, fpsLimit: 60 }]));
      replies[0].resolve(Response.json([{ ...options, fpsLimit: 30 }]));

      const olderRequest = await olderPromise,
        newerRequest = await newerRequestPromise,
        olderScene = olderRequest ? await engine.continueLoad(olderRequest) : undefined,
        newerScene = newerRequest ? await engine.continueLoad(newerRequest) : undefined;

      expect(fetchConfig).toHaveBeenCalledTimes(2);
      expect(transfer).not.toHaveBeenCalled();
      expect(newerTransfer).toHaveBeenCalledOnce();
      expect(olderScene).toBeUndefined();
      expect(newerScene?.actualOptions.fpsLimit).toBe(fps60);
      expect(engine.items).toEqual([newerScene]);
    } finally {
      replies[0].resolve(Response.json(options));
      replies[1].resolve(Response.json(options));
      fetchConfig.mockRestore();
      transfer.mockRestore();
      newerTransfer.mockRestore();
      engine.items[0]?.destroy();
    }
  });

  it("skips array selection and DOM creation for stale JSON without AbortController", async () => {
    const engine = createEngine(),
      oldHost = document.createElement("div"),
      entered = Promise.withResolvers<boolean>(),
      response = Promise.withResolvers<Response>(),
      fetchConfig = vi.spyOn(globalThis, "fetch").mockImplementation(() => {
        entered.resolve(true);

        return response.promise;
      }),
      options = { autoPlay: false, particles: { number: { value: noParticles } } },
      random = vi.fn().mockReturnValue(0),
      id = "selection-generation",
      remote = Response.json([options, options]);

    engine.setRandom(random);
    vi.stubGlobal("AbortController", undefined);
    try {
      const older = engine.load({ id, element: oldHost, url: "/slow", options: [options] });

      await entered.promise;
      const newer = await engine.load({ id, element: document.createElement("canvas"), options }),
        draws = random.mock.calls.length;

      response.resolve(remote);
      expect(await older).toBeUndefined();
      expect(random).toHaveBeenCalledTimes(draws);
      expect(oldHost.childElementCount).toBe(0);
      expect(newer).toBeDefined();
      expect(engine.items).toEqual([newer]);
    } finally {
      response.resolve(remote);
      vi.unstubAllGlobals();
      fetchConfig.mockRestore();
      engine.items[0]?.destroy();
    }
  });

  it("discards late URL data before transferring the superseded canvas or starting its fallback", async () => {
    const engine = createEngine(),
      oldCanvas = document.createElement("canvas"),
      transfer = vi.spyOn(oldCanvas, "transferControlToOffscreen"),
      entered = Promise.withResolvers<RequestInit["signal"]>(),
      reply = Promise.withResolvers<Response>(),
      fetchConfig = vi.spyOn(globalThis, "fetch").mockImplementation((_input, init) => {
        entered.resolve(init?.signal);

        return reply.promise;
      }),
      options = { autoPlay: false, particles: { number: { value: noParticles } } },
      id = "superseded-url";

    try {
      const older = engine.load({ id, element: oldCanvas, url: "/slow", options }),
        signal = await entered.promise,
        newer = await engine.load({ id, element: document.createElement("canvas"), options });

      expect(signal?.aborted).toBe(true);
      reply.resolve(Response.json(options));
      expect(await older).toBeUndefined();
      expect(transfer).not.toHaveBeenCalled();
      expect(newer).toBeDefined();
      expect(engine.items).toEqual([newer]);
    } finally {
      reply.resolve(Response.json(options));
      fetchConfig.mockRestore();
      transfer.mockRestore();
      engine.items[0]?.destroy();
    }
  });

  it("discards an overlapping load for the same id instead of replacing the newer container", async () => {
    globalThis.window = TestWindow;

    const one = 1,
      firstIndex = 0;

    containerId++;

    const id = `load-order-${containerId.toString()}`,
      older = loadContainer(id),
      newer = loadContainer(id);

    try {
      const [olderContainer, newerContainer] = await Promise.all([
        older,
        newer,
      ]);

      expect(olderContainer).toBeUndefined();
      expect(newerContainer).toBeDefined();

      const items = tsParticles.items.filter(item => item.id.description === id);

      expect(items).toHaveLength(one);
      expect(items[firstIndex]).toBe(newerContainer);
      expect(newerContainer?.destroyed).toBe(false);
    } finally {
      /* both loads must settle, so a rejected one cannot install a container after the cleanup */
      await Promise.allSettled([older, newer]);

      for (const item of tsParticles.items.filter(item => item.id.description === id)) {
        item.destroy();
      }
    }
  });

  it("returns the container of sequential loads for the same id", async () => {
    globalThis.window = TestWindow;

    containerId++;

    const id = `load-order-sequential-${containerId.toString()}`,
      firstContainer = await loadContainer(id);

    expect(firstContainer).toBeDefined();

    const secondContainer = await loadContainer(id);

    try {
      expect(secondContainer).toBeDefined();
      expect(tsParticles.items.filter(item => item.id.description === id)).toEqual([secondContainer]);
    } finally {
      secondContainer?.destroy();
    }
  });
});
