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
