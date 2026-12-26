import type { WorkerProfile } from "@tsparticles/worker/host";

export function createParticlesWorkerProfile(workerUrl: string | URL): WorkerProfile {
  return {
    createWorker: (): Worker => {
      const resolved = typeof document === "undefined" ? workerUrl : new URL(workerUrl.toString(), document.baseURI);

      return new Worker(resolved, { type: "module" });
    },
  };
}
