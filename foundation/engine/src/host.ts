import type { ICanvasMetrics } from "./Core/Interfaces/ILoadParams.js";
import type { IResizeEvent } from "./Options/Interfaces/IResizeEvent.js";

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
