import type { Engine, ILoadParams } from "@tsparticles/engine";
import type { WorkerHostExtension } from "@tsparticles/worker/host";
import { registerWorkerHostExtension } from "@tsparticles/worker/host";

const registeredEngines = new WeakSet<Engine>(),
  imageProbeConcurrency = 4;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function prepareImages(options: unknown, signal?: AbortSignal): Promise<boolean> {
  if (typeof document === "undefined") {
    return true;
  }

  const sources = new Set<string>(),
    resolveImages = (value: unknown): void => {
      if (Array.isArray(value)) {
        value.forEach(resolveImages);
      } else if (isRecord(value) && typeof value["src"] === "string" && value["src"]) {
        const source = value["src"],
          url = new URL(source, document.baseURI);

        if (!/^[a-z][a-z\d+.-]*:/iu.test(source)) {
          value["src"] = url.href;
        }
        sources.add(url.href);
      }
    },
    visit = (value: unknown): void => {
      if (Array.isArray(value)) {
        value.forEach(visit);
      } else if (isRecord(value)) {
        const shape = value["shape"];

        if (isRecord(shape) && isRecord(shape["options"])) {
          if (shape["type"] === "random") {
            delete shape["options"]["image"];
            delete shape["options"]["path"];
            delete value["preload"];
            shape["type"] = [
              "arrow",
              "cards",
              "circle",
              "clubs",
              "cog",
              "diamonds",
              "heart",
              "infinity",
              "line",
              "matrix",
              "polygon",
              "ribbon",
              "rounded-polygon",
              "rounded-rect",
              "spiral",
              "spades",
              "square",
              "squircle",
              "star",
              "text",
              "triangle",
            ];
          }

          resolveImages(shape["options"]["image"]);
          resolveImages(shape["options"]["images"]);
        }

        resolveImages(value["preload"]);
        Object.values(value).forEach(visit);
      }
    };

  visit(options);

  for (const source of sources) {
    if (/^data:image\/svg\+xml[;,]/iu.test(source) || /\.svgz?$/iu.test(new URL(source).pathname)) {
      return false;
    }
  }

  return new Promise<boolean>((resolve, reject) => {
    const pending = sources.values();
    let stopped = false;

    const probe = async (): Promise<void> => {
      while (!stopped && !signal?.aborted) {
        const next = pending.next();

        if (next.done) {
          return;
        }

        const response = await fetch(next.value, { signal });

        void response.body?.cancel().catch(() => undefined);

        if (!response.ok || /^image\/svg\+xml(?:\s*;|$)/iu.test(response.headers.get("content-type") ?? "")) {
          stopped = true;
          resolve(false);

          return;
        }
      }
    };

    void Promise.all(Array.from({ length: Math.min(imageProbeConcurrency, sources.size) }, probe)).then(
      () => {
        resolve(!signal?.aborted);
      },
      (error: unknown) => {
        stopped = true;
        reject(error instanceof Error ? error : new Error("Image probe failed", { cause: error }));
      },
    );
  });
}

const imageWorkerExtension: WorkerHostExtension = {
  id: "shape-image",
  async prepare(_params: ILoadParams, options: unknown, signal?: AbortSignal) {
    return (await prepareImages(options, signal)) ? { options } : undefined;
  },
};

export function registerImageWorkerExtension(engine: Engine): void {
  if (registeredEngines.has(engine)) {
    return;
  }

  registerWorkerHostExtension(engine, imageWorkerExtension);
  registeredEngines.add(engine);
}
