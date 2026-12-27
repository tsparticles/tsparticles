import type { WorkerClickHit, WorkerClickSubscription, WorkerPointerRecord } from "../Host/WorkerSceneTypes.js";
import type { HostContract } from "../Host/HostContractRegistry.js";
import type { IEngine } from "@tsparticles/core";

export interface WorkerRuntimeProfile {
  register?(engine: IEngine, host: WorkerHostClient): void | Promise<void>;
}

export type WorkerHostContract = HostContract;

export interface WorkerHostWatchSubscription<T> {
  readonly current: T | undefined;
  close(): void;
}

export interface WorkerHostClient {
  call(contract: WorkerHostContract, operation: string, input: unknown, signal?: AbortSignal): Promise<unknown>;
  subscribeClicks(): WorkerClickSubscription;
  watch<T>(
    contract: WorkerHostContract,
    stream: string,
    input: unknown,
    signal?: AbortSignal,
  ): Promise<WorkerHostWatchSubscription<T>>;
}

export type { WorkerClickHit, WorkerClickSubscription, WorkerPointerRecord };
