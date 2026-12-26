import type { Engine, ILoadParams } from "@tsparticles/engine";
import type { WorkerHostExtension } from "@tsparticles/worker/host";
import { registerWorkerHostExtension } from "@tsparticles/worker/host";

const registeredEngines = new WeakSet<Engine>(),
  workerPointCount = 300;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function prepareInlineSvgPath(options: unknown): unknown {
  if (!isRecord(options) || typeof document === "undefined") {
    return options;
  }

  const particles = isRecord(options["particles"]) ? options["particles"] : undefined,
    move = particles && isRecord(particles["move"]) ? particles["move"] : undefined,
    path = move && isRecord(move["path"]) ? move["path"] : undefined,
    pathOptions = isRecord(path?.["options"]) ? path["options"] : undefined,
    inlinePath = isRecord(pathOptions?.["path"]) ? pathOptions["path"] : undefined,
    data = Array.isArray(inlinePath?.["data"])
      ? inlinePath["data"].filter((item): item is string => typeof item === "string")
      : [];

  if (!pathOptions || !inlinePath || !data.length) {
    return options;
  }

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.style.width = "0";
  svg.style.height = "0";
  svg.style.visibility = "hidden";
  document.documentElement.appendChild(svg);

  try {
    const workerPaths: { length: number; points: { x: number; y: number }[] }[] = [];

    for (const pathData of data) {
      const element = document.createElementNS("http://www.w3.org/2000/svg", "path");

      element.setAttribute("d", pathData);
      svg.appendChild(element);

      const length = element.getTotalLength();

      if (!Number.isFinite(length) || length <= 0) {
        continue;
      }

      const points: { x: number; y: number }[] = [];

      for (let index = 0; index < workerPointCount; index++) {
        const point = element.getPointAtLength((length * index) / workerPointCount);

        points.push({ x: point.x, y: point.y });
      }

      workerPaths.push({ length, points });
    }

    if (!workerPaths.length) {
      return undefined;
    }

    pathOptions["__workerSvgPaths"] = workerPaths;

    return options;
  } finally {
    svg.remove();
  }
}

const svgPathWorkerExtension: WorkerHostExtension = {
  id: "path-svg",
  prepare(_params: ILoadParams, options: unknown) {
    const prepared = prepareInlineSvgPath(options);

    return prepared === undefined ? undefined : { options: prepared };
  },
};

export function registerSvgPathWorkerExtension(engine: Engine): void {
  if (registeredEngines.has(engine)) {
    return;
  }

  registerWorkerHostExtension(engine, svgPathWorkerExtension);
  registeredEngines.add(engine);
}
