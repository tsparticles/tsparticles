import type { Container, Engine } from "@tsparticles/engine";
import type { IEngine } from "@tsparticles/core";
import type { WorkerHostClient } from "./WorkerTypes.js";

export interface WorkerRuntimeExtensionContext {
  readonly container: Container;
  readonly engine: Engine;
  readonly host: WorkerHostClient;
  postMessage(message: Record<string, unknown>): void;
}

export interface WorkerRuntimeExtension {
  readonly id: string;
  attach?(context: WorkerRuntimeExtensionContext, data: unknown): void | Promise<void>;
  destroy?(context: WorkerRuntimeExtensionContext): void | Promise<void>;
  message?(context: WorkerRuntimeExtensionContext, type: string, message: unknown): void | Promise<void>;
  snapshot?(context: WorkerRuntimeExtensionContext): unknown;
}

const extensions = new WeakMap<IEngine, Map<string, WorkerRuntimeExtension>>();

export function registerWorkerRuntimeExtension(engine: IEngine, extension: WorkerRuntimeExtension): void {
  let engineExtensions = extensions.get(engine);

  if (!engineExtensions) {
    engineExtensions = new Map();
    extensions.set(engine, engineExtensions);
  }

  const existing = engineExtensions.get(extension.id);

  if (existing && existing !== extension) {
    throw new Error(`A different worker runtime extension is already registered for ${extension.id}`);
  }

  engineExtensions.set(extension.id, extension);
}

export function getWorkerRuntimeExtensions(engine: IEngine): readonly WorkerRuntimeExtension[] {
  return [...(extensions.get(engine)?.values() ?? [])];
}
