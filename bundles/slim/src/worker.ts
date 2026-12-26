import { installWorkerRuntime } from "@tsparticles/worker/worker";
import { loadSlim } from "./index.js";

installWorkerRuntime({
  register: async engine => {
    await loadSlim(engine);
  },
});
