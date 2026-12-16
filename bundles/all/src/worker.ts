import { installWorkerRuntime } from "@tsparticles/engine/worker";
import { loadAll } from "./index.js";

installWorkerRuntime({
  register: async engine => {
    await loadAll(engine);
  },
});
