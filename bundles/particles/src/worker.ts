import { createParticles } from "./particles.js";
import { installWorkerRuntime } from "@tsparticles/worker/worker";

installWorkerRuntime({
  register: async engine => {
    await createParticles(engine).init();
  },
});
