import { installWorkerRuntime } from "@tsparticles/worker/worker";
import { loadAll } from "./index.js";

installWorkerRuntime({
  register: async engine => {
    await loadAll(engine);
  },
});
