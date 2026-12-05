import type { Container } from "@tsparticles/engine";
import type { WorkerSceneHandle } from "@tsparticles/engine/host";

export interface IParticlesState {
  init: boolean;
  library?: Container | WorkerSceneHandle;
}
