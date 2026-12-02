import type { WorkerProfile } from "@tsparticles/engine/host";

/** Creates a Basic profile with an optional module-worker URL. */
export function createBasicWorkerProfile(workerUrl: string | URL = "./worker.js"): WorkerProfile {
  return {
    createWorker: (): Worker => {
      const resolved = typeof document === "undefined" ? workerUrl : new URL(workerUrl.toString(), document.baseURI);

      return new Worker(resolved, { type: "module" });
    },
  };
}

/** Standard managed-worker profile for the Basic bundle. */
export const basicWorkerProfile = createBasicWorkerProfile();
