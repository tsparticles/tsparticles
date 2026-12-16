import { createFireworks } from "./fireworks.js";
import { installWorkerRuntime } from "@tsparticles/engine/worker";

installWorkerRuntime({
  register: async engine => {
    await createFireworks(engine).init();
  },
});
