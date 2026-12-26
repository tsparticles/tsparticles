import type { Engine, ILoadParams } from "@tsparticles/engine";
import type { WorkerHostExtension } from "@tsparticles/worker/host";
import type { WorkerRuntimeExtensionContext } from "@tsparticles/worker/worker";
import { registerWorkerHostExtension } from "@tsparticles/worker/host";
import { registerWorkerRuntimeExtension } from "@tsparticles/worker/worker";

const registeredEngines = new WeakSet<Engine>(),
  defaultSampleCount = 400,
  half = 0.5;

interface PolygonWorkerData {
  readonly positions: readonly { readonly x: number; readonly y: number }[];
  readonly scale: number;
  readonly size: { readonly height: number; readonly width: number };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function preparePolygon(options: unknown, signal?: AbortSignal): Promise<PolygonWorkerData | null | undefined> {
  if (!isRecord(options) || typeof document === "undefined" || typeof DOMParser === "undefined") {
    return null;
  }

  const polygon = options["polygon"];

  if (!isRecord(polygon) || typeof polygon["url"] !== "string") {
    return null;
  }

  const enabled =
    typeof polygon["enable"] === "boolean"
      ? polygon["enable"]
      : typeof polygon["type"] === "string" && polygon["type"] !== "none";

  if (!enabled) {
    return null;
  }

  const response = await fetch(polygon["url"], { signal });

  if (!response.ok) {
    return;
  }

  const parser = new DOMParser(),
    doc = parser.parseFromString(await response.text(), "image/svg+xml"),
    svg = doc.getElementsByTagName("svg").item(0);

  if (!svg) {
    return;
  }

  const elements = svg.getElementsByTagName("path"),
    paths: SVGPathElement[] = [];

  for (let index = 0; index < elements.length; index++) {
    const path = elements.item(index);

    if (path) {
      paths.push(path);
    }
  }

  if (!paths.length) {
    return;
  }

  const particles = isRecord(options["particles"]) ? options["particles"] : undefined,
    number = particles && isRecord(particles["number"]) ? particles["number"] : undefined,
    targetCount =
      typeof number?.["value"] === "number" && Number.isFinite(number["value"]) ? number["value"] : defaultSampleCount,
    lengths = paths.map(path => path.getTotalLength()),
    cumulativeLengths: number[] = [],
    totalLength = lengths.reduce((total, length, index) => {
      cumulativeLengths[index] = total + length;

      return cumulativeLengths[index] ?? total;
    }, 0),
    positions: { x: number; y: number }[] = [];

  if (totalLength <= 0) {
    return;
  }

  for (let index = 0; index < targetCount; index++) {
    const distance = (totalLength * index) / Math.max(1, targetCount),
      pathIndex = cumulativeLengths.findIndex(
        (endpoint, pathPosition) =>
          distance <= endpoint && (pathPosition === 0 || distance > (cumulativeLengths[pathPosition - 1] ?? 0)),
      ),
      path = pathIndex >= 0 ? paths[pathIndex] : undefined;

    if (!path) {
      continue;
    }

    const before = pathIndex === 0 ? 0 : (cumulativeLengths[pathIndex - 1] ?? 0),
      point = path.getPointAtLength(Math.max(0, distance - before));

    positions.push({ x: point.x, y: point.y });
  }

  if (!positions.length) {
    return;
  }

  if (number) {
    number["value"] = 0;
  }

  const width = Number.parseFloat(svg.getAttribute("width") ?? "0"),
    height = Number.parseFloat(svg.getAttribute("height") ?? "0"),
    pathData = `M ${positions.map(point => `${point.x} ${point.y}`).join(" L ")}`;

  polygon["url"] = undefined;
  polygon["enable"] = false;
  polygon["data"] = {
    path: pathData,
    size: {
      height: Number.isFinite(height) ? height : 0,
      width: Number.isFinite(width) ? width : 0,
    },
  };

  return {
    positions,
    scale: typeof polygon["scale"] === "number" && Number.isFinite(polygon["scale"]) ? polygon["scale"] : 1,
    size: {
      height: Number.isFinite(height) ? height : 0,
      width: Number.isFinite(width) ? width : 0,
    },
  };
}

const polygonWorkerExtension: WorkerHostExtension = {
  id: "polygon-mask",
  async prepare(_params: ILoadParams, options: unknown, signal?: AbortSignal) {
    try {
      const data = await preparePolygon(options, signal);

      if (data === undefined) {
        return undefined;
      }

      return data ? { data, options } : { options };
    } catch {
      return undefined;
    }
  },
};

export function registerPolygonMaskWorkerExtension(engine: Engine): void {
  if (registeredEngines.has(engine)) {
    return;
  }

  registerWorkerHostExtension(engine, polygonWorkerExtension);
  registerWorkerRuntimeExtension(engine, {
    id: polygonWorkerExtension.id,
    attach(context: WorkerRuntimeExtensionContext, input: unknown): void {
      if (!isRecord(input) || !Array.isArray(input["positions"]) || !isRecord(input["size"])) {
        return;
      }

      const data = input as unknown as PolygonWorkerData,
        scale = data.scale * context.container.retina.pixelRatio,
        offsetX = (context.container.canvas.size.width - data.size.width * scale) * half,
        offsetY = (context.container.canvas.size.height - data.size.height * scale) * half;

      for (const position of data.positions) {
        if (!Number.isFinite(position.x) || !Number.isFinite(position.y)) {
          throw new TypeError("worker initial positions must contain finite x and y coordinates");
        }

        const x = position.x * scale + offsetX,
          y = position.y * scale + offsetY;

        if (!Number.isFinite(x) || !Number.isFinite(y)) {
          throw new TypeError("worker transformed initial positions must contain finite x and y coordinates");
        }

        context.container.particles.addParticle({ x, y });
      }
    },
  });
  registeredEngines.add(engine);
}
