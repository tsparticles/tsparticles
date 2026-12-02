import { installWorkerRuntime } from "@tsparticles/engine/worker";
import { loadBasic } from "./index.js";

installWorkerRuntime({
  register: async engine => {
    await loadBasic(engine);
  },
});
