import { createFireworks } from "./fireworks.js";
import { installWorkerRuntime } from "@tsparticles/worker/worker";

installWorkerRuntime({
  register: async engine => {
    await createFireworks(engine).init();
  },
});
