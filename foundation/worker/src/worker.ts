import type { Container, Engine, ILoadParams } from "@tsparticles/engine";
import { isRecord, toRuntimeMessage } from "./Worker/WorkerProtocol.js";
import type { WorkerRuntimeExtensionContext } from "./Worker/WorkerRuntimeExtensions.js";
import type { WorkerRuntimeProfile } from "./Worker/WorkerTypes.js";
import type { WorkerScope } from "./Worker/WorkerProtocol.js";
import { createEngine } from "@tsparticles/engine";
import { createWorkerHostClient } from "./Worker/WorkerHostClient.js";
import { getWorkerRuntimeExtensions } from "./Worker/WorkerRuntimeExtensions.js";
export type { WorkerClickHit, WorkerClickSubscription, WorkerPointerRecord, WorkerWheelRecord } from "./host.js";
export { registerWorkerRuntimeExtension } from "./Worker/WorkerRuntimeExtensions.js";
export type { WorkerRuntimeExtension, WorkerRuntimeExtensionContext } from "./Worker/WorkerRuntimeExtensions.js";
export type {
  WorkerHostClient,
  WorkerHostContract,
  WorkerHostWatchSubscription,
  WorkerRuntimeProfile,
} from "./Worker/WorkerTypes.js";

type EmitterAdder = (this: Container, options: Record<string, unknown>) => unknown;

function isEmitterAdder(value: unknown): value is EmitterAdder {
  return typeof value === "function";
}

function getWorkerExtensionSnapshots(engine: Engine, context: WorkerRuntimeExtensionContext): Record<string, unknown> {
  const snapshots: Record<string, unknown> = {};

  for (const extension of getWorkerRuntimeExtensions(engine)) {
    const snapshot = extension.snapshot?.(context);

    if (snapshot !== undefined) {
      snapshots[extension.id] = snapshot;
    }
  }

  return snapshots;
}

/**
 * Installs a minimal scene runtime in a dedicated module worker.
 * @param profile - optional worker-local plugin registration
 */
export function installWorkerRuntime(profile: WorkerRuntimeProfile = {}): void {
  const scope = globalThis as WorkerScope,
    engine = createEngine();

  let container: Awaited<ReturnType<Engine["load"]>> | undefined,
    extensionContext: WorkerRuntimeExtensionContext | undefined,
    attachReserved = false;
  const workerHostClient = createWorkerHostClient(scope),
    { host } = workerHostClient;

  scope.onmessage = event => {
    if (workerHostClient.handleMessage(event.data)) {
      return;
    }

    const message = toRuntimeMessage(event.data);

    if (!message) {
      if (isRecord(event.data) && event.data["type"] === "attach") {
        scope.postMessage({
          type: "error",
          error: "invalid OffscreenCanvas attach target",
          requestId: typeof event.data["requestId"] === "number" ? event.data["requestId"] : undefined,
        });
      } else {
        scope.postMessage({
          type: "ack",
          ok: false,
          error: "invalid worker message",
          requestId:
            isRecord(event.data) && typeof event.data["requestId"] === "number" ? event.data["requestId"] : undefined,
        });
      }

      return;
    }

    void (async (): Promise<void> => {
      if (message.type === "attach") {
        if (attachReserved || container) {
          scope.postMessage({
            type: "error",
            error: "worker scene slot is already reserved or occupied",
            requestId: message.requestId,
          });

          return;
        }

        attachReserved = true;
        try {
          await (profile.register ? profile.register(engine, host) : undefined);
          container = await engine.load({
            id: message.id,
            element: message.element,
            canvasMetrics: message.canvasMetrics,
            options: message.options,
          } satisfies ILoadParams);

          if (!container) {
            attachReserved = false;
            scope.postMessage({ type: "error", error: "worker load was superseded", requestId: message.requestId });

            return;
          }

          extensionContext = {
            container,
            engine,
            host,
            postMessage(message: Record<string, unknown>): void {
              scope.postMessage(message);
            },
          };

          for (const extension of getWorkerRuntimeExtensions(engine)) {
            await extension.attach?.(extensionContext, message.extensions?.[extension.id]);
          }

          const surface = container.canvas.renderCanvas;

          scope.postMessage({
            type: "ready",
            count: container.particles.count,
            width: surface?.width,
            height: surface?.height,
            ratio: container.retina.pixelRatio,
            requestId: message.requestId,
          });
        } catch (error) {
          const failedContainer = container;

          container = undefined;
          attachReserved = false;
          try {
            failedContainer?.destroy();
          } catch (cleanupError) {
            engine.getLogger().error("Error rolling back worker attach", cleanupError);
          }
          scope.postMessage({
            type: "error",
            error: error instanceof Error ? error.message : String(error),
            requestId: message.requestId,
          });
        }

        return;
      }

      if (!container) {
        scope.postMessage({
          type: "ack",
          ok: false,
          error: "worker scene is not attached",
          requestId: message.requestId,
        });

        return;
      }

      try {
        if (message.type === "pause") {
          container.pause();
        } else if (message.type === "play") {
          container.play();
        } else if (message.type === "stop") {
          container.stop();
        } else if (message.type === "addEmitter") {
          const addEmitter: unknown = Reflect.get(container, "addEmitter");

          if (!isEmitterAdder(addEmitter)) {
            throw new Error("worker scene does not support emitters");
          }

          await addEmitter.call(container, message.options);
        } else if (message.type === "visibility") {
          container.pageHidden = message.hidden;
          if (message.hidden) {
            container.pause();
          } else if (container.actualOptions.pauseOnBlur) {
            container.play(true);
          }
        } else if (message.type === "export") {
          const blob = await container.export(message.exportType, message.options);

          scope.postMessage({
            type: "ack",
            ok: true,
            blob,
            count: container.particles.count,
            ratio: container.retina.pixelRatio,
            requestId: message.requestId,
          });

          return;
        } else if (message.type === "resize") {
          await container.canvas.updateMetrics(message.metrics);
        } else if (message.type === "destroy") {
          if (extensionContext) {
            for (const extension of getWorkerRuntimeExtensions(engine)) {
              await extension.destroy?.(extensionContext);
            }
          }
          container.destroy();
          container = undefined;
          extensionContext = undefined;
          attachReserved = false;
          scope.postMessage({ type: "destroyed", remaining: engine.items.length, requestId: message.requestId });

          return;
        }

        if (extensionContext) {
          for (const extension of getWorkerRuntimeExtensions(engine)) {
            await extension.message?.(extensionContext, message.type, message);
          }
        }

        const surface = container.canvas.renderCanvas;

        scope.postMessage({
          type: "ack",
          ok: true,
          count: container.particles.count,
          width: surface?.width,
          height: surface?.height,
          ratio: container.retina.pixelRatio,
          playing: container.animationStatus,
          extensions: extensionContext ? getWorkerExtensionSnapshots(engine, extensionContext) : undefined,
          requestId: message.requestId,
        });
      } catch (error) {
        scope.postMessage({
          type: "ack",
          ok: false,
          error: error instanceof Error ? error.message : String(error),
          requestId: message.requestId,
        });
      }
    })();
  };
}
