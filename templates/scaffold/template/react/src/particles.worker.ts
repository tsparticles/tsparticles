import { installWorkerRuntime } from "@tsparticles/worker/worker";
import { loadSlim } from "@tsparticles/slim";

installWorkerRuntime({
  register: async engine => {
    await loadSlim(engine);
  },
});
