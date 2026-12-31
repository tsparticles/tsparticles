import { installWorkerRuntime } from "@tsparticles/worker/worker";
import { loadBasic } from "./index.js";

installWorkerRuntime({
  register: async engine => {
    await loadBasic(engine);
  },
});
