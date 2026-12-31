import type { Container, Engine, ICanvasMetrics, ILoadParams } from "@tsparticles/engine";
import type { HostContract, HostContractRegistry } from "./HostContractRegistry.js";

/** Snapshot returned by a managed worker scene. */
export interface WorkerSceneSnapshot {
  readonly blob?: Blob;
  readonly count: number;
  readonly extensions?: Readonly<Record<string, unknown>>;
  readonly height: number | undefined;
  readonly ratio: number;
  readonly width: number | undefined;
}

export interface WorkerPointerRecord {
  readonly clickTime?: number;
  readonly interactionId?: number;
  readonly kind: "move" | "down" | "up" | "leave";
  readonly layoutRevision: number;
  readonly pointerId: number | undefined;
  readonly pointerType: string | undefined;
  readonly sequence: number;
  readonly tapDuration?: number;
  readonly x: number | undefined;
  readonly y: number | undefined;
}

export interface WorkerClickHit {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

export interface WorkerClickSubscription {
  readonly id: number;
  close(): void;
  query(record: WorkerPointerRecord): Promise<WorkerClickHit[]>;
}

export interface WorkerWheelRecord {
  readonly ctrlKey: boolean;
  readonly deltaY: number;
  readonly layoutRevision: number;
  readonly metaKey: boolean;
  readonly sequence: number;
  readonly x: number;
  readonly y: number;
}

export interface WorkerWheelResult {
  readonly factor: number;
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

export function normalizeCanvasPointer(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
  pixelRatio: number,
): { x: number; y: number } {
  if (!Number.isFinite(clientX) || !Number.isFinite(clientY) || !Number.isFinite(pixelRatio) || pixelRatio <= 0) {
    throw new RangeError("Pointer coordinates and pixel ratio must be finite");
  }

  const rect = canvas.getBoundingClientRect();

  return {
    x: (clientX - rect.left) * pixelRatio,
    y: (clientY - rect.top) * pixelRatio,
  };
}

export function normalizeWindowPointer(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
  pixelRatio: number,
): { x: number; y: number } {
  if (!Number.isFinite(clientX) || !Number.isFinite(clientY) || !Number.isFinite(pixelRatio) || pixelRatio <= 0) {
    throw new RangeError("Pointer coordinates and pixel ratio must be finite");
  }

  return normalizeCanvasPointer(canvas, clientX, clientY, pixelRatio);
}

/** A managed scene attached to a dedicated worker. */
export interface WorkerSceneHandle {
  readonly destroyed: boolean;
  readonly generation: number;
  readonly id: string;
  readonly isWorkerScene: true;
  addEmitter(options: unknown): Promise<WorkerSceneSnapshot | undefined>;
  destroy(): Promise<WorkerSceneSnapshot | undefined>;
  export(type: string, options?: Record<string, unknown>): Promise<Blob | undefined>;
  pause(): Promise<WorkerSceneSnapshot | undefined>;
  play(): Promise<WorkerSceneSnapshot | undefined>;
  stop(): Promise<WorkerSceneSnapshot | undefined>;
  updateMetrics(metrics: ICanvasMetrics): Promise<WorkerSceneSnapshot | undefined>;
  updatePointer(record: WorkerPointerRecord): Promise<WorkerSceneSnapshot | undefined>;
  updateWheel(record: WorkerWheelRecord): Promise<WorkerSceneSnapshot | undefined>;
}

/** Creates the dedicated worker used by a managed profile. */
export interface WorkerProfile {
  requirements?: readonly HostContractRequirement[];
  createWorker(): Worker | Promise<Worker>;
  prepare?(params: ILoadParams): Promise<boolean>;
}

/** A provider requirement declared by a worker profile or plugin package. */
export interface HostContractRequirement {
  readonly contract: HostContract;
  readonly optionPath: string;
  readonly required: boolean;
}

export interface WorkerAudioCue {
  readonly cueId: string;
  readonly generation: number;
  readonly volume: number;
}

export interface WorkerAudioState {
  readonly muted: boolean;
  readonly ready: boolean;
  readonly state: "locked" | "muted" | "ready";
}

export interface SceneHostOptions {
  readonly engine: Engine;
  readonly profile?: WorkerProfile;
  readonly registry?: HostContractRegistry;
}

/** Returns true for a managed worker scene handle. */
export function isWorkerSceneHandle(scene: Container | WorkerSceneHandle | undefined): scene is WorkerSceneHandle {
  return scene !== undefined && "isWorkerScene" in scene && scene.isWorkerScene;
}
