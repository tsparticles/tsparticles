import { afterEach, expect, it, vi } from "vitest";
import { InteractionManager } from "../../../../plugins/interactivity/src/InteractionManager.js";
import type { InteractivityContainer } from "../../../../plugins/interactivity/src/types.js";
import { TestOffscreenCanvas } from "../Fixture/OffscreenCanvas.js";
import { createEngine } from "@tsparticles/engine";

afterEach(() => {
  vi.unstubAllGlobals();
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
