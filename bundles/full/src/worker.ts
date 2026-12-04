import { installWorkerRuntime } from "@tsparticles/engine/worker";
import { loadFull } from "./index.js";

installWorkerRuntime({
  register: async engine => {
    await loadFull(engine);
  },
});
