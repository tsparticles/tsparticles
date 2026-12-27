import type { WorkerClickHit, WorkerClickSubscription, WorkerPointerRecord } from "../Host/WorkerSceneTypes.js";
import type { WorkerHostClient, WorkerHostContract, WorkerHostWatchSubscription } from "./WorkerTypes.js";
import type { WorkerScope } from "./WorkerProtocol.js";
import { isRecord } from "./WorkerProtocol.js";

const hostOperationTimeout = 8000;

export interface WorkerHostClientRuntime {
  readonly host: WorkerHostClient;
  handleMessage(value: unknown): boolean;
}

export function createWorkerHostClient(scope: WorkerScope): WorkerHostClientRuntime {
  let nextHostRequestId = 0,
    nextHostSubscriptionId = 0;
  const callRequests = new Map<number, (value: unknown) => void>(),
    callErrors = new Map<number, (error: Error) => void>(),
    watchResolvers = new Map<
      number,
      {
        reject(error: Error): void;
        resolve(): void;
      }
    >(),
    watchSubscriptions = new Map<
      number,
      {
        subscription: WorkerHostWatchSubscription<unknown>;
        setCurrent(value: unknown): void;
      }
    >(),
    host: WorkerHostClient = {
      call(contract: WorkerHostContract, operation: string, input: unknown, signal?: AbortSignal): Promise<unknown> {
        if (signal?.aborted) {
          return Promise.reject(new DOMException("Host call was cancelled", "AbortError"));
        }

        const requestId = ++nextHostRequestId;

        return new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
              callRequests.delete(requestId);
              callErrors.delete(requestId);
              reject(new Error("Host call timed out"));
            }, hostOperationTimeout),
            settleResolve = resolve,
            settleReject = reject;

          callRequests.set(requestId, value => {
            clearTimeout(timer);
            settleResolve(value);
          });
          callErrors.set(requestId, error => {
            clearTimeout(timer);
            settleReject(error);
          });
          try {
            scope.postMessage({ type: "host-call", contract, operation, input, requestId });
          } catch (error) {
            callRequests.delete(requestId);
            callErrors.delete(requestId);
            reject(error instanceof Error ? error : new Error("Host call could not be posted"));
          }
        });
      },
      watch<T>(
        contract: WorkerHostContract,
        stream: string,
        input: unknown,
        signal?: AbortSignal,
      ): Promise<WorkerHostWatchSubscription<T>> {
        if (signal?.aborted) {
          return Promise.reject(new DOMException("Host watch was cancelled", "AbortError"));
        }

        const subscriptionId = ++nextHostSubscriptionId;

        return new Promise((resolve, reject) => {
          let current: T | undefined,
            closed = false,
            settled = false;
          const rejectWatch = (error: Error): void => {
              if (settled) {
                return;
              }

              settled = true;
              clearTimeout(timer);
              signal?.removeEventListener("abort", onAbort);
              watchResolvers.delete(subscriptionId);
              watchSubscriptions.delete(subscriptionId);
              reject(error);
            },
            onAbort = (): void => {
              if (!settled) {
                rejectWatch(new DOMException("Host watch was cancelled", "AbortError"));
              }

              subscription.close();
            },
            subscription: WorkerHostWatchSubscription<T> = {
              get current(): T | undefined {
                return current;
              },
              close(): void {
                if (closed) {
                  return;
                }

                closed = true;
                clearTimeout(timer);
                signal?.removeEventListener("abort", onAbort);
                watchResolvers.delete(subscriptionId);
                watchSubscriptions.delete(subscriptionId);
                scope.postMessage({ type: "host-watch-close", subscriptionId });
              },
            },
            timer = setTimeout(() => {
              rejectWatch(new Error("Host watch timed out"));
            }, hostOperationTimeout);

          watchSubscriptions.set(subscriptionId, {
            subscription,
            setCurrent(value: unknown): void {
              if (!closed) {
                current = value as T;
              }
            },
          });
          watchResolvers.set(subscriptionId, {
            reject: error => {
              rejectWatch(error);
            },
            resolve: () => {
              if (settled) {
                return;
              }

              settled = true;
              clearTimeout(timer);
              resolve(subscription);
            },
          });

          signal?.addEventListener("abort", onAbort, { once: true });

          try {
            scope.postMessage({ type: "host-watch", contract, stream, input, subscriptionId });
          } catch (error) {
            rejectWatch(error instanceof Error ? error : new Error("Host watch could not be posted"));
          }
        });
      },
      subscribeClicks(): WorkerClickSubscription {
        const subscriptionId = ++nextHostSubscriptionId;

        return {
          id: subscriptionId,
          close(): void {
            scope.postMessage({ type: "host-click-close", subscriptionId });
          },
          query(record: WorkerPointerRecord): Promise<WorkerClickHit[]> {
            const requestId = ++nextHostRequestId;

            return new Promise((resolve, reject) => {
              callRequests.set(requestId, value => {
                if (Array.isArray(value)) {
                  resolve(value as WorkerClickHit[]);
                } else {
                  reject(new Error("Invalid worker click hit response"));
                }
              });
              callErrors.set(requestId, reject);
              try {
                scope.postMessage({ type: "host-click-query", subscriptionId, record, requestId });
              } catch (error) {
                callRequests.delete(requestId);
                callErrors.delete(requestId);
                reject(error instanceof Error ? error : new Error("Click query could not be posted"));
              }
            });
          },
        };
      },
    };

  return {
    host,
    handleMessage(value: unknown): boolean {
      if (!isRecord(value)) {
        return false;
      }

      const type = value["type"],
        requestId = typeof value["requestId"] === "number" ? value["requestId"] : undefined,
        subscriptionId = typeof value["subscriptionId"] === "number" ? value["subscriptionId"] : undefined;

      if (type === "host-call-result" && requestId !== undefined) {
        callRequests.get(requestId)?.(value["result"]);
        callRequests.delete(requestId);
        callErrors.delete(requestId);

        return true;
      }

      if (type === "host-call-error" && requestId !== undefined) {
        callErrors.get(requestId)?.(
          new Error(typeof value["error"] === "string" ? value["error"] : "Host call failed"),
        );
        callRequests.delete(requestId);
        callErrors.delete(requestId);

        return true;
      }

      if (type === "host-watch-initial" && subscriptionId !== undefined) {
        const watch = watchSubscriptions.get(subscriptionId);

        watch?.setCurrent(value["value"]);
        watchResolvers.get(subscriptionId)?.resolve();
        watchResolvers.delete(subscriptionId);

        return true;
      }

      if (type === "host-watch-update" && subscriptionId !== undefined) {
        watchSubscriptions.get(subscriptionId)?.setCurrent(value["value"]);

        return true;
      }

      if (type === "host-watch-error" && subscriptionId !== undefined) {
        watchResolvers
          .get(subscriptionId)
          ?.reject(new Error(typeof value["error"] === "string" ? value["error"] : "Host watch failed"));
        watchResolvers.delete(subscriptionId);
        watchSubscriptions.delete(subscriptionId);

        return true;
      }

      return false;
    },
  };
}
