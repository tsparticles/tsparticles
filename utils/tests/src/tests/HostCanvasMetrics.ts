/* eslint-disable @typescript-eslint/no-magic-numbers */
import { afterEach, expect, it, vi } from "vitest";
import { observeCanvasMetrics } from "../../../../foundation/engine/src/host.js";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("rearms the resolution query and coalesces layout and DPR changes into one snapshot", () => {
  vi.useFakeTimers();
  let width = 80,
    notifyResize: ResizeObserverCallback | undefined;
  const canvas = document.createElement("canvas"),
    changes = vi.fn(),
    queries: EventTarget[] = [],
    observe = vi.fn(),
    disconnect = vi.fn(),
    match = vi.fn(() => {
      const query = new EventTarget();

      queries.push(query);

      return query;
    });

  Object.defineProperties(canvas, { offsetWidth: { get: () => width }, offsetHeight: { value: 40 } });
  vi.stubGlobal("devicePixelRatio", 1);
  vi.stubGlobal("matchMedia", match);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      disconnect = disconnect;
      observe = observe;
      constructor(callback: ResizeObserverCallback) {
        notifyResize = callback;
      }
    },
  );

  const subscription = observeCanvasMetrics(canvas, { enable: true, delay: 0.1 }, changes),
    notify = (): void => notifyResize?.([], {} as ResizeObserver);

  expect(subscription.initialMetrics).toEqual({ width: 80, height: 40, pixelRatio: 1 });
  expect(observe).toHaveBeenCalledWith(canvas, { box: "border-box" });
  expect(match).toHaveBeenCalledWith("(resolution: 1dppx)");
  notify();
  vi.advanceTimersByTime(100);
  expect(changes).not.toHaveBeenCalled();

  vi.stubGlobal("devicePixelRatio", 2);
  queries[0]?.dispatchEvent(new Event("change"));
  expect(match).toHaveBeenLastCalledWith("(resolution: 2dppx)");
  queries[0]?.dispatchEvent(new Event("change"));
  expect(match).toHaveBeenCalledTimes(2);
  vi.advanceTimersByTime(50);
  width = 120;
  notify();
  vi.advanceTimersByTime(99);
  expect(changes).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(changes).toHaveBeenCalledExactlyOnceWith({ width: 120, height: 40, pixelRatio: 2 });

  width = 0;
  notify();
  subscription.disconnect();
  subscription.disconnect();
  notify();
  queries[1]?.dispatchEvent(new Event("change"));
  vi.runAllTimers();
  expect(disconnect).toHaveBeenCalledOnce();
  expect(changes).toHaveBeenCalledOnce();
  expect(match).toHaveBeenCalledTimes(2);
});

it("uses the canvas window fallback and releases it on disconnect", () => {
  vi.useFakeTimers();
  const canvas = document.createElement("canvas"),
    changes = vi.fn();

  vi.stubGlobal("ResizeObserver", undefined);
  vi.stubGlobal("matchMedia", undefined);
  vi.stubGlobal("devicePixelRatio", 1);
  const subscription = observeCanvasMetrics(canvas, { enable: true, delay: 0 }, changes);

  vi.stubGlobal("devicePixelRatio", 1.5);
  window.dispatchEvent(new Event("resize"));
  vi.runAllTimers();
  expect(changes).toHaveBeenCalledExactlyOnceWith({ width: 0, height: 0, pixelRatio: 1.5 });
  subscription.disconnect();
  vi.stubGlobal("devicePixelRatio", 2);
  window.dispatchEvent(new Event("resize"));
  vi.runAllTimers();
  expect(changes).toHaveBeenCalledOnce();
});

it("measures a disabled subscription using the canvas's owning window", () => {
  const iframe = document.createElement("iframe");

  document.body.append(iframe);
  try {
    const view = iframe.contentWindow,
      canvas = iframe.contentDocument?.createElement("canvas");

    if (!view || !canvas) {
      throw new Error("Missing frame");
    }
    const add = vi.spyOn(view, "addEventListener");

    Object.defineProperty(view, "devicePixelRatio", { value: 3 });
    const subscription = observeCanvasMetrics(canvas, { enable: false, delay: 0 }, vi.fn());

    expect(subscription.initialMetrics.pixelRatio).toBe(3);
    subscription.disconnect();
    expect(add).not.toHaveBeenCalled();
  } finally {
    iframe.remove();
  }
});

it("releases the element observer if resolution monitoring fails during setup", () => {
  const disconnect = vi.fn();

  vi.stubGlobal(
    "ResizeObserver",
    class {
      disconnect = disconnect;
      observe = vi.fn();
    },
  );
  vi.stubGlobal("matchMedia", () => {
    throw new Error("resolution query unavailable");
  });
  expect(() => observeCanvasMetrics(document.createElement("canvas"), { enable: true, delay: 0 }, vi.fn())).toThrow(
    "resolution query unavailable",
  );
  expect(disconnect).toHaveBeenCalledOnce();
});
