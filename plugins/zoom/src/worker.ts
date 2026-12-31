import type { WorkerWheelRecord } from "@tsparticles/worker/host";

export interface WorkerWheelZoom {
  readonly factor: number;
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

export function normalizeWheelZoom(
  canvas: HTMLCanvasElement,
  record: WorkerWheelRecord,
  currentZoom: number,
  minZoom: number,
  maxZoom: number,
): WorkerWheelZoom | undefined {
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
