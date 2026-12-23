import type { ICanvasMetrics, ILoadParams } from "./Core/Interfaces/ILoadParams.js";
import type { Engine } from "./Core/Engine/Engine.js";
import type { ISourceOptions } from "./Types/ISourceOptions.js";
import { createEngine } from "./createEngine.js";

export interface WorkerRuntimeProfile {
  register?(engine: Engine, host: WorkerHostClient): void | Promise<void>;
}

export interface WorkerHostContract {
  readonly id: string;
  readonly major: number;
}

export interface WorkerHostWatchSubscription<T> {
  readonly current: T | undefined;
  close(): void;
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

interface AttachMessage {
  canvasMetrics?: ICanvasMetrics;
  element: OffscreenCanvas;
  id: string;
  initialPositions?: { x: number; y: number }[];
  options?: ISourceOptions;
  requestId?: number;
  type: "attach";
}

type RuntimeMessage =
  | AttachMessage
  | { requestId?: number; type: "destroy" }
  | { requestId?: number; type: "pause" }
  | { requestId?: number; type: "play" }
  | { record: WorkerPointerRecord; requestId?: number; type: "pointer" }
  | { exportType: string; options: Record<string, unknown>; requestId?: number; type: "export" }
  | { record: WorkerWheelRecord; requestId?: number; type: "wheel" }
  | { hidden: boolean; requestId?: number; type: "visibility" }
  | { metrics: ICanvasMetrics; requestId?: number; type: "resize" };

type WorkerScope = typeof globalThis & {
  onmessage: ((event: MessageEvent<unknown>) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
};

const hostOperationTimeout = 8000,
  workerHalf = 0.5;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCanvasMetrics(value: unknown): value is ICanvasMetrics {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value["height"] === "number" && typeof value["width"] === "number" && typeof value["pixelRatio"] === "number"
  );
}

function toRuntimeMessage(value: unknown): RuntimeMessage | undefined {
  if (!isRecord(value) || typeof value["type"] !== "string") {
    return undefined;
  }

  const type = value["type"];

  switch (type) {
    case "attach": {
      const id = value["id"],
        element = value["element"];

      return typeof id === "string" &&
        typeof element === "object" &&
        element !== null &&
        typeof (element as { getContext?: unknown }).getContext === "function"
        ? {
            canvasMetrics: value["canvasMetrics"] as ICanvasMetrics | undefined,
            element: element as OffscreenCanvas,
            id,
            initialPositions: Array.isArray(value["initialPositions"])
              ? (value["initialPositions"] as { x: number; y: number }[])
              : undefined,
            options: value["options"] as ISourceOptions | undefined,
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type,
          }
        : undefined;
    }
    case "destroy":
    case "pause":
    case "play":
      return { requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined, type };
    case "visibility":
      return typeof value["hidden"] === "boolean"
        ? {
            hidden: value["hidden"],
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "visibility",
          }
        : undefined;
    case "pointer": {
      if (!isRecord(value["record"])) {
        return undefined;
      }

      const record = value["record"];

      return typeof record["kind"] === "string" &&
        typeof record["layoutRevision"] === "number" &&
        typeof record["sequence"] === "number"
        ? {
            record: record as unknown as WorkerPointerRecord,
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "pointer",
          }
        : undefined;
    }
    case "wheel": {
      if (!isRecord(value["record"])) {
        return undefined;
      }

      const wheel = value["record"];

      return typeof wheel["ctrlKey"] === "boolean" &&
        typeof wheel["deltaY"] === "number" &&
        typeof wheel["layoutRevision"] === "number" &&
        typeof wheel["metaKey"] === "boolean" &&
        typeof wheel["sequence"] === "number" &&
        typeof wheel["x"] === "number" &&
        typeof wheel["y"] === "number"
        ? {
            record: wheel as unknown as WorkerWheelRecord,
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "wheel",
          }
        : undefined;
    }
    case "export":
      return typeof value["exportType"] === "string" && isRecord(value["options"])
        ? {
            exportType: value["exportType"],
            options: value["options"],
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "export",
          }
        : undefined;
    case "resize":
      return isCanvasMetrics(value["metrics"])
        ? {
            metrics: value["metrics"],
            requestId: typeof value["requestId"] === "number" ? value["requestId"] : undefined,
            type: "resize",
          }
        : undefined;
    default:
      return undefined;
  }
}

/**
 * Installs a minimal scene runtime in a dedicated module worker.
 * @param profile - optional worker-local plugin registration
 */
export function installWorkerRuntime(profile: WorkerRuntimeProfile = {}): void {
  const workerDefaultSoundVolume = 100,
    scope = globalThis as WorkerScope,
    engine = createEngine();

  let container: Awaited<ReturnType<Engine["load"]>> | undefined,
    attachReserved = false,
    nextHostRequestId = 0,
    nextHostSubscriptionId = 0,
    pointerSequence = 0,
    pointerLayoutRevision = 0,
    pointerPosition: { x: number; y: number } | undefined,
    pointerDownPosition: { x: number; y: number } | undefined,
    pointerClickPosition: { x: number; y: number } | undefined,
    pointerInside = false,
    pointerClicking = false,
    pointerInteractionId = 0,
    pointerClickTime: number | undefined,
    workerSoundsCueSent = false,
    workerSoundsCue:
      | {
          cues: unknown[];
          eventName: string;
          volume: number;
        }
      | undefined,
    workerSoundSources: string[] = [];
  const callRequests = new Map<number, (value: unknown) => void>(),
    callErrors = new Map<number, (error: Error) => void>(),
    watchResolvers = new Map<
      number,
      {
        reject(error: Error): void;
        resolve(subscription: WorkerHostWatchSubscription<unknown>): void;
      }
    >(),
    watchSubscriptions = new Map<
      number,
      {
        close(): void;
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
          callRequests.set(requestId, resolve);
          callErrors.set(requestId, reject);
          const timer = setTimeout(() => {
              callRequests.delete(requestId);
              callErrors.delete(requestId);
              reject(new Error("Host call timed out"));
            }, hostOperationTimeout),
            settleResolve = resolve;

          callRequests.set(requestId, value => {
            clearTimeout(timer);
            settleResolve(value);
          });
          const settleReject = reject;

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
            closed = false;
          const timer = setTimeout(() => {
              watchResolvers.delete(subscriptionId);
              watchSubscriptions.delete(subscriptionId);
              reject(new Error("Host watch timed out"));
            }, hostOperationTimeout),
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
                watchResolvers.delete(subscriptionId);
                watchSubscriptions.delete(subscriptionId);
                scope.postMessage({ type: "host-watch-close", subscriptionId });
              },
            };

          watchSubscriptions.set(subscriptionId, {
            close(): void {
              subscription.close();
            },
            setCurrent(value: unknown): void {
              if (!closed) {
                current = value as T;
              }
            },
          });
          watchResolvers.set(subscriptionId, {
            reject: error => {
              clearTimeout(timer);
              watchSubscriptions.delete(subscriptionId);
              reject(error);
            },
            resolve: value => {
              clearTimeout(timer);
              resolve(value as WorkerHostWatchSubscription<T>);
            },
          });

          try {
            scope.postMessage({
              type: "host-watch",
              contract,
              stream,
              input,
              subscriptionId,
            });
          } catch (error) {
            watchResolvers.delete(subscriptionId);
            watchSubscriptions.delete(subscriptionId);
            reject(error instanceof Error ? error : new Error("Host watch could not be posted"));
          }
          if (signal) {
            signal.addEventListener(
              "abort",
              () => {
                subscription.close();
              },
              { once: true },
            );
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

  scope.onmessage = event => {
    if (isRecord(event.data)) {
      const type = event.data["type"],
        requestId = typeof event.data["requestId"] === "number" ? event.data["requestId"] : undefined,
        subscriptionId = typeof event.data["subscriptionId"] === "number" ? event.data["subscriptionId"] : undefined;

      if (type === "host-call-result" && requestId !== undefined) {
        callRequests.get(requestId)?.(event.data["result"]);
        callRequests.delete(requestId);
        callErrors.delete(requestId);

        return;
      }

      if (type === "host-call-error" && requestId !== undefined) {
        callErrors.get(requestId)?.(
          new Error(typeof event.data["error"] === "string" ? event.data["error"] : "Host call failed"),
        );
        callRequests.delete(requestId);
        callErrors.delete(requestId);

        return;
      }

      if (type === "host-watch-initial" && subscriptionId !== undefined) {
        const subscription = watchSubscriptions.get(subscriptionId);

        subscription?.setCurrent(event.data["value"]);
        watchResolvers.get(subscriptionId)?.resolve(subscription as unknown as WorkerHostWatchSubscription<unknown>);
        watchResolvers.delete(subscriptionId);

        return;
      }

      if (type === "host-watch-update" && subscriptionId !== undefined) {
        watchSubscriptions.get(subscriptionId)?.setCurrent(event.data["value"]);

        return;
      }

      if (type === "host-watch-error" && subscriptionId !== undefined) {
        watchResolvers
          .get(subscriptionId)
          ?.reject(new Error(typeof event.data["error"] === "string" ? event.data["error"] : "Host watch failed"));
        watchResolvers.delete(subscriptionId);
        watchSubscriptions.delete(subscriptionId);

        return;
      }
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

          workerSoundsCueSent = false;
          workerSoundSources = [];
          workerSoundsCue = undefined;

          const actualOptions = container.actualOptions as unknown as Record<string, unknown>,
            sounds = isRecord(actualOptions["sounds"]) ? actualOptions["sounds"] : undefined,
            soundEvents = sounds?.["enable"] === true && Array.isArray(sounds["events"]) ? sounds["events"] : [];

          for (const soundEvent of soundEvents) {
            if (!isRecord(soundEvent)) {
              continue;
            }

            let eventNames: string[] = [];

            if (Array.isArray(soundEvent["event"])) {
              eventNames = soundEvent["event"].filter((item): item is string => typeof item === "string");
            } else if (typeof soundEvent["event"] === "string") {
              eventNames = [soundEvent["event"]];
            }

            const audio = soundEvent["audio"],
              melodies = soundEvent["melodies"],
              notes = soundEvent["notes"];

            if (Array.isArray(audio)) {
              for (const item of audio) {
                if (typeof item === "string") {
                  workerSoundSources.push(item);
                } else if (isRecord(item) && typeof item["source"] === "string") {
                  workerSoundSources.push(item["source"]);
                }
              }
            } else if (typeof audio === "string") {
              workerSoundSources.push(audio);
            } else if (isRecord(audio) && typeof audio["source"] === "string") {
              workerSoundSources.push(audio["source"]);
            }

            let cues: unknown[] = [];

            if (Array.isArray(audio)) {
              cues = [{ audio }];
            } else if (audio !== undefined) {
              cues = [{ audio }];
            } else if (Array.isArray(melodies)) {
              cues = [{ melodies }];
            } else if (Array.isArray(notes)) {
              cues = [{ notes }];
            }

            let volume = workerDefaultSoundVolume;

            if (isRecord(sounds?.["volume"]) && typeof sounds["volume"]["value"] === "number") {
              volume = sounds["volume"]["value"];
            } else if (typeof sounds?.["volume"] === "number") {
              volume = sounds["volume"];
            }

            if (eventNames.includes("soundsUnmuted") && sounds?.["autoPlay"] !== false) {
              workerSoundsCue = {
                cues,
                eventName: "soundsUnmuted",
                volume,
              };
            }

            for (const eventName of eventNames) {
              if (eventName === "soundsUnmuted") {
                continue;
              }

              container.engine.addEventListener(eventName, () => {
                scope.postMessage({
                  type: "worker-audio-cue",
                  eventName,
                  cues,
                  volume,
                });
              });
            }
          }

          if (soundEvents.length > 0) {
            scope.postMessage({
              type: "worker-audio-preload",
              sources: [...new Set(workerSoundSources)],
            });
          }

          if (message.initialPositions?.length) {
            const payloadOptions = message.options,
              optionsRecord = container.actualOptions as unknown as Record<string, unknown>,
              polygon = isRecord(optionsRecord["polygon"]) ? optionsRecord["polygon"] : undefined;
            let polygonScale = 1;

            if (typeof payloadOptions?.["__workerPolygonScale"] === "number") {
              polygonScale = payloadOptions["__workerPolygonScale"];
            } else if (typeof polygon?.["scale"] === "number") {
              polygonScale = polygon["scale"];
            }

            const scale = polygonScale * container.retina.pixelRatio,
              payloadSize = isRecord(payloadOptions?.["__workerPolygonSize"])
                ? payloadOptions["__workerPolygonSize"]
                : undefined;
            let dataWidth = 0,
              dataHeight = 0;

            if (typeof payloadSize?.["width"] === "number") {
              dataWidth = payloadSize["width"];
            } else if (isRecord(polygon?.["data"]) && isRecord(polygon["data"]["size"])) {
              const size = polygon["data"]["size"];

              if (typeof size["width"] === "number") {
                dataWidth = size["width"];
              }
            }

            if (typeof payloadSize?.["height"] === "number") {
              dataHeight = payloadSize["height"];
            } else if (isRecord(polygon?.["data"]) && isRecord(polygon["data"]["size"])) {
              const size = polygon["data"]["size"];

              if (typeof size["height"] === "number") {
                dataHeight = size["height"];
              }
            }

            const offsetX = (container.canvas.size.width - dataWidth * scale) * workerHalf,
              offsetY = (container.canvas.size.height - dataHeight * scale) * workerHalf;

            for (const position of message.initialPositions) {
              if (!Number.isFinite(position.x) || !Number.isFinite(position.y)) {
                throw new TypeError("worker initial positions must contain finite x and y coordinates");
              }
              const x = position.x * scale + offsetX,
                y = position.y * scale + offsetY;

              if (!Number.isFinite(x) || !Number.isFinite(y)) {
                throw new TypeError("worker transformed initial positions must contain finite x and y coordinates");
              }

              container.particles.addParticle({ x, y });
            }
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
        } else if (message.type === "visibility") {
          container.pageHidden = message.hidden;
          if (message.hidden) {
            container.pause();
          } else if (container.actualOptions.pauseOnBlur) {
            container.play(true);
          }
        } else if (message.type === "pointer") {
          const record = message.record;

          if (record.sequence < pointerSequence || record.layoutRevision < pointerLayoutRevision) {
            // Discard stale input without changing pointer state.
          } else {
            pointerSequence = record.sequence;
            pointerLayoutRevision = record.layoutRevision;
            if (record.kind === "leave") {
              pointerInside = false;
              pointerClicking = false;
              pointerPosition = undefined;
              pointerDownPosition = undefined;
              pointerClickPosition = undefined;
              const workerContainer = container as unknown as {
                interactionManager?: {
                  interactivityData: {
                    mouse: {
                      clicking?: boolean;
                      downPosition?: { x: number; y: number };
                      inside: boolean;
                      position?: { x: number; y: number };
                    };
                    status?: string;
                  };
                };
              };

              if (workerContainer.interactionManager) {
                const mouse = workerContainer.interactionManager.interactivityData.mouse;

                mouse.inside = false;
                mouse.position = undefined;
                mouse.clicking = false;
                mouse.downPosition = undefined;
                workerContainer.interactionManager.interactivityData.status = "pointerleave";
              }
            } else {
              const x = record.x,
                y = record.y;

              if (x === undefined || y === undefined) {
                // Ignore move/down/up records without both coordinates.
              } else {
                pointerInside = true;
                pointerPosition = { x, y };
                const workerContainer = container as unknown as {
                    interactionManager?: {
                      interactivityData: {
                        mouse: {
                          clicking?: boolean;
                          clickPosition?: { x: number; y: number };
                          clickTime?: number;
                          downPosition?: { x: number; y: number };
                          inside: boolean;
                          position?: { x: number; y: number };
                        };
                        status?: string;
                      };
                      handleClickMode(mode: string): void;
                    };
                  },
                  interactionManager = workerContainer.interactionManager;

                if (interactionManager) {
                  interactionManager.interactivityData.mouse.position = { x, y };
                  interactionManager.interactivityData.mouse.inside = true;
                  if (record.kind === "move") {
                    interactionManager.interactivityData.status = "pointermove";
                  } else if (record.kind === "down") {
                    interactionManager.interactivityData.status = "pointerdown";
                  } else {
                    interactionManager.interactivityData.status = "pointerup";
                  }
                }
                if (record.kind === "down") {
                  if (!workerSoundsCueSent && workerSoundsCue) {
                    workerSoundsCueSent = true;
                    scope.postMessage({
                      type: "worker-audio-cue",
                      eventName: workerSoundsCue.eventName,
                      cues: workerSoundsCue.cues,
                      volume: workerSoundsCue.volume,
                    });
                  }

                  pointerClicking = true;
                  pointerDownPosition = { ...pointerPosition };
                  pointerInteractionId = record.interactionId ?? pointerInteractionId + 1;
                  if (interactionManager) {
                    const mouse = interactionManager.interactivityData.mouse;

                    mouse.clicking = true;
                    mouse.downPosition = { ...pointerPosition };
                  }
                } else if (record.kind === "up") {
                  pointerClickPosition = { ...pointerPosition };
                  pointerClicking = false;
                  pointerClickTime = record.clickTime ?? performance.now();
                  if (interactionManager) {
                    const mouse = interactionManager.interactivityData.mouse;

                    mouse.clicking = false;
                    mouse.clickPosition = { ...pointerPosition };
                    mouse.clickTime = pointerClickTime;

                    const onClickMode = (
                        container.actualOptions as unknown as {
                          interactivity?: {
                            events?: { onClick?: { enable?: boolean; mode?: string | string[] } };
                          };
                        }
                      ).interactivity?.events?.onClick?.mode,
                      onClickEnabled =
                        (
                          container.actualOptions as unknown as {
                            interactivity?: { events?: { onClick?: { enable?: boolean } } };
                          }
                        ).interactivity?.events?.onClick?.enable !== false,
                      clickModes: string[] = [];

                    if (Array.isArray(onClickMode)) {
                      clickModes.push(...onClickMode);
                    } else if (onClickMode) {
                      clickModes.push(onClickMode);
                    }

                    if (onClickEnabled) {
                      for (const mode of clickModes) {
                        interactionManager.handleClickMode(mode);
                      }
                    }
                  }
                }
              }
            }
          }
        } else if (message.type === "wheel") {
          // Wheel normalization and zoom min/max stay host/worker-local until plugin replay is extracted.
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
        } else {
          container.destroy();
          container = undefined;
          attachReserved = false;
          scope.postMessage({ type: "destroyed", remaining: engine.items.length, requestId: message.requestId });

          return;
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
          pointer: {
            clicking: pointerClicking,
            clickTime: pointerClickTime,
            clickPosition: pointerClickPosition,
            downPosition: pointerDownPosition,
            inside: pointerInside,
            interactionId: pointerInteractionId,
            position: pointerPosition,
            layoutRevision: pointerLayoutRevision,
            sequence: pointerSequence,
          },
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
