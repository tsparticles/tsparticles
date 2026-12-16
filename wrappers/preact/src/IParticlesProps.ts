import type { CSSProperties, RefObject } from "preact/compat";
import type { Container, Engine, ISourceOptions } from "@tsparticles/engine";
import type { WorkerProfile, WorkerSceneHandle } from "@tsparticles/engine/host";

export interface IParticlesProps {
  engine: Engine;
  id?: string;
  width?: string;
  height?: string;
  options?: ISourceOptions;
  url?: string;
  params?: ISourceOptions;
  style?: CSSProperties;
  className?: string;
  canvasClassName?: string;
  container?: RefObject<Container | WorkerSceneHandle | undefined>;
  particlesLoaded?: (container?: Container | WorkerSceneHandle) => Promise<void>;
  worker?: boolean;
  workerProfile?: WorkerProfile;
  theme?: string;
}
