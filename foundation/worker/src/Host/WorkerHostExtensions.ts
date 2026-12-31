import type { HostContractRegistry } from "./HostContractRegistry.js";
import type { IEngine } from "@tsparticles/core";
import type { ILoadParams } from "@tsparticles/engine";
import type { WorkerPointerRecord } from "../host.js";

export interface WorkerHostPreparation {
  readonly data?: unknown;
  readonly options: unknown;
}

export interface WorkerHostExtension {
  readonly id: string;
  message?(message: Record<string, unknown>, sceneId: string): void;
  pointer?(record: WorkerPointerRecord, sceneId: string): void;
  prepare?(
    params: ILoadParams,
    options: unknown,
    signal?: AbortSignal,
  ): Promise<WorkerHostPreparation | undefined> | WorkerHostPreparation | undefined;
  register?(registry: HostContractRegistry): void;
}

const extensions = new WeakMap<IEngine, Map<string, WorkerHostExtension>>();

export function registerWorkerHostExtension(engine: IEngine, extension: WorkerHostExtension): void {
  let engineExtensions = extensions.get(engine);

  if (!engineExtensions) {
    engineExtensions = new Map();
    extensions.set(engine, engineExtensions);
  }

  const existing = engineExtensions.get(extension.id);

  if (existing && existing !== extension) {
    throw new Error(`A different worker host extension is already registered for ${extension.id}`);
  }

  engineExtensions.set(extension.id, extension);
}

export function getWorkerHostExtensions(engine: IEngine): readonly WorkerHostExtension[] {
  return [...(extensions.get(engine)?.values() ?? [])];
}
