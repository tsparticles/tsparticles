import { createParticles } from "./particles.js";
import { installWorkerRuntime } from "@tsparticles/engine/worker";

installWorkerRuntime({
  register: async engine => {
    await createParticles(engine).init();
  },
});
