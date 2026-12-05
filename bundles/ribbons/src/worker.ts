import { createRibbons } from "./ribbons.js";
import { installWorkerRuntime } from "@tsparticles/engine/worker";

installWorkerRuntime({
  register: async engine => {
    await createRibbons(engine).init();
  },
});
