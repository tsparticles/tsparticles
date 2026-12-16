import type { Container, Engine, ISourceOptions } from "@tsparticles/engine";
import type { WorkerProfile, WorkerSceneHandle } from "@tsparticles/engine/host";

import { JSX } from "solid-js";

export interface IParticlesProps {
  engine: Engine;
  id?: string;
  width?: string;
  height?: string;
  options?: ISourceOptions;
  url?: string;
  params?: ISourceOptions;
  style?: JSX.CSSProperties;
  class?: string;
  canvasClass?: string;
  container?: { current: Container | WorkerSceneHandle };
  worker?: boolean;
  workerProfile?: WorkerProfile;
  theme?: string;
  particlesLoaded?: (container?: Container | WorkerSceneHandle) => Promise<void>;
}
