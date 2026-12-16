import { installWorkerRuntime } from "@tsparticles/engine/worker";
import { loadSlim } from "./index.js";

installWorkerRuntime({
  register: async engine => {
    await loadSlim(engine);
  },
});
