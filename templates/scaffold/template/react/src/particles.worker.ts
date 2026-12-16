import { installWorkerRuntime } from "@tsparticles/engine/worker";
import { loadSlim } from "@tsparticles/slim";

installWorkerRuntime({
  register: async engine => {
    await loadSlim(engine);
  },
});
