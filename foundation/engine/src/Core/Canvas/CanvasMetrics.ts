import type { ICanvasMetrics, ILoadParams } from "../Interfaces/ILoadParams.js";

/**
 * Captures host measurements before an asynchronous load can replace an existing scene.
 * @param metrics - caller-owned measurements
 * @param element - requested render target
 * @returns the validated snapshot for the new container
 */
export function captureCanvasMetrics(metrics: ICanvasMetrics, element: ILoadParams["element"]): ICanvasMetrics {
  if (typeof OffscreenCanvas === "undefined" || !(element instanceof OffscreenCanvas)) {
    throw new TypeError("canvasMetrics requires an explicit OffscreenCanvas");
  }

  const { width, height, pixelRatio } = metrics,
    maxCanvasDimension = 0xffffffff;

  if (!Number.isFinite(pixelRatio) || pixelRatio <= 0) {
    throw new RangeError("canvasMetrics.pixelRatio must be finite and positive");
  }

  for (const dimension of [width, height]) {
    if (
      !Number.isFinite(dimension) ||
      dimension < 0 ||
      Math.floor(dimension * Math.max(1, pixelRatio)) > maxCanvasDimension
    ) {
      throw new RangeError("canvasMetrics dimensions must produce a valid unsigned canvas size");
    }
  }

  return { width, height, pixelRatio };
}
