import type { Engine } from "@tsparticles/engine";
import type { HostContractRegistry } from "./HostContractRegistry.js";
import type { WorkerHostExtension } from "./WorkerHostExtensions.js";
import { isRecord } from "./WorkerSerialization.js";

export function createWorkerHostBridge(
  worker: Worker,
  engine: Engine,
  registry: HostContractRegistry,
  extensions: readonly WorkerHostExtension[],
  sceneId: string,
): () => void {
  let active = true;
  const watches = new Map<number, { close(): void }>(),
    calls = new Map<number, AbortController>(),
    listener = (event: MessageEvent<unknown>): void => {
      if (!active || !isRecord(event.data)) {
        return;
      }

      for (const extension of extensions) {
        extension.message?.(event.data, sceneId);
      }

      const type = event.data["type"];

      if (type === "host-call") {
        const requestId = event.data["requestId"],
          contract = event.data["contract"],
          operation = event.data["operation"],
          input = event.data["input"];

        if (
          typeof requestId !== "number" ||
          !isRecord(contract) ||
          typeof contract["id"] !== "string" ||
          typeof contract["major"] !== "number" ||
          typeof operation !== "string"
        ) {
          return;
        }

        const controller = new AbortController();

        calls.set(requestId, controller);
        void registry
          .call({ id: contract["id"], major: contract["major"] }, operation, input, controller.signal)
          .then(result => {
            calls.delete(requestId);
            if (active) {
              worker.postMessage({ type: "host-call-result", requestId, result });
            }
          })
          .catch((error: unknown) => {
            calls.delete(requestId);
            if (active) {
              worker.postMessage({
                type: "host-call-error",
                requestId,
                error: error instanceof Error ? error.message : String(error),
              });
            }
          });
      } else if (type === "host-watch") {
        const subscriptionId = event.data["subscriptionId"],
          contract = event.data["contract"],
          stream = event.data["stream"],
          input = event.data["input"];

        if (
          typeof subscriptionId !== "number" ||
          !isRecord(contract) ||
          typeof contract["id"] !== "string" ||
          typeof contract["major"] !== "number" ||
          typeof stream !== "string"
        ) {
          return;
        }

        try {
          const subscription = registry.watch(
            { id: contract["id"], major: contract["major"] },
            stream,
            input,
            new AbortController().signal,
            value => {
              if (active) {
                worker.postMessage({ type: "host-watch-initial", subscriptionId, value });
              }
            },
            value => {
              if (active) {
                worker.postMessage({ type: "host-watch-update", subscriptionId, value });
              }
            },
          );

          watches.set(subscriptionId, subscription);
        } catch (error) {
          worker.postMessage({
            type: "host-watch-error",
            subscriptionId,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      } else if (type === "host-watch-close") {
        const subscriptionId = event.data["subscriptionId"];

        if (typeof subscriptionId === "number") {
          watches.get(subscriptionId)?.close();
          watches.delete(subscriptionId);
        }
      } else if (type === "host-click-query") {
        const requestId = event.data["requestId"];

        if (typeof requestId === "number") {
          worker.postMessage({ type: "host-click-result", requestId, result: [] });
        }
      }
    };

  worker.addEventListener("message", listener);

  return (): void => {
    active = false;
    worker.removeEventListener("message", listener);
    for (const [requestId, controller] of calls) {
      controller.abort();
      try {
        worker.postMessage({ type: "host-call-error", requestId, error: "Host bridge closed" });
      } catch {
        // The worker may already be closed; its pending call is rejected by teardown locally.
      }
    }
    calls.clear();
    for (const subscription of watches.values()) {
      try {
        subscription.close();
      } catch (error) {
        engine.getLogger().warning("Error closing host watch", error);
      }
    }
    watches.clear();
  };
}
