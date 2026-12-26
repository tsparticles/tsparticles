import { createRibbons } from "./ribbons.js";
import { installWorkerRuntime } from "@tsparticles/worker/worker";

installWorkerRuntime({
  register: async engine => {
    await createRibbons(engine).init();
  },
});
