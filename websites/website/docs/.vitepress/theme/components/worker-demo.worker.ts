import { loadAll } from "@tsparticles/all";
import { installWorkerRuntime } from "@tsparticles/worker/worker";

installWorkerRuntime({
  register: async engine => {
    await loadAll(engine);
  },
});
