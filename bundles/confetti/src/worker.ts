import { createConfetti } from "./confetti.js";
import { installWorkerRuntime } from "@tsparticles/worker/worker";

installWorkerRuntime({
  register: async engine => {
    await createConfetti(engine).init();
  },
});
