import type { Container, ISourceOptions } from "@tsparticles/engine";
import type { WorkerProfile, WorkerSceneHandle } from "@tsparticles/engine/host";
import type { CSSProperties } from "react";

export interface IParticlesProps {
  id?: string;
  options?: ISourceOptions;
  url?: string;
  style?: CSSProperties;
  className?: string;
  particlesLoaded?: (container?: Container | WorkerSceneHandle) => Promise<void> | void;
  worker?: boolean;
  workerProfile?: WorkerProfile;
}
