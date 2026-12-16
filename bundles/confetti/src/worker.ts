import { createConfetti } from "./confetti.js";
import { installWorkerRuntime } from "@tsparticles/engine/worker";

installWorkerRuntime({
  register: async engine => {
    await createConfetti(engine).init();
  },
});
