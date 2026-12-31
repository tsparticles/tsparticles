import type { WorkerProfile } from "@tsparticles/worker/host";

export function createFireworksWorkerProfile(workerUrl?: string | URL): WorkerProfile {
  return {
    createWorker: async (): Promise<Worker> => {
      const url = workerUrl ?? (await import("./worker-url.mjs")).workerUrl,
        resolved = typeof document === "undefined" ? url : new URL(url.toString(), document.baseURI);

      return new Worker(resolved, { type: "module" });
    },
  };
}
