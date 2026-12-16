import type { ILoadParams, ISourceOptions } from "@tsparticles/engine";
import type { WorkerProfile } from "@tsparticles/engine/host";

function soundsEnabled(options: ISourceOptions): boolean {
  const sounds = options["sounds"];

  return typeof sounds === "object" && sounds !== null && Reflect.get(sounds, "enable") === true;
}

export function createFireworksWorkerProfile(workerUrl: string | URL): WorkerProfile {
  return {
    prepare: (params: ILoadParams): Promise<boolean> => {
      const options = params.options;

      if (Array.isArray(options)) {
        return Promise.resolve(!options.some(option => soundsEnabled(option)));
      }

      return Promise.resolve(options === undefined || !soundsEnabled(options));
    },
    createWorker: (): Worker => {
      const resolved = typeof document === "undefined" ? workerUrl : new URL(workerUrl.toString(), document.baseURI);

      return new Worker(resolved, { type: "module" });
    },
  };
}
