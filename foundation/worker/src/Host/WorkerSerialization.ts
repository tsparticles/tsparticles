import type { ILoadParams } from "@tsparticles/engine";
import type { WorkerSceneSnapshot } from "./WorkerSceneTypes.js";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function stripWorkerUnsupportedValues(value: unknown): unknown {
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

export function getManagedCanvas(element: ILoadParams["element"], id: string): HTMLCanvasElement {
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

export function snapshot(message: unknown): WorkerSceneSnapshot | undefined {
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
    extensions: isRecord(record["extensions"]) ? record["extensions"] : undefined,
    height: typeof record["height"] === "number" ? record["height"] : undefined,
    ratio: record["ratio"],
    width: typeof record["width"] === "number" ? record["width"] : undefined,
  };
}
