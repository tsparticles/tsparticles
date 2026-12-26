import { installWorkerRuntime } from "@tsparticles/worker/worker";
import { loadFull } from "./index.js";

installWorkerRuntime({
  register: async engine => {
    await loadFull(engine);
  },
});
