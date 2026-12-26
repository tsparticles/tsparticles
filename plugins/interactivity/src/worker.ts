import type { WorkerHostExtension, WorkerPointerRecord } from "@tsparticles/worker/host";
import type { IEngine } from "@tsparticles/core";
import type { InteractivityRuntimeContainer } from "./types.js";
import { registerWorkerHostExtension } from "@tsparticles/worker/host";
import { registerWorkerRuntimeExtension } from "@tsparticles/worker/worker";

const registeredEngines = new WeakSet<IEngine>();

export function registerInteractivityWorkerExtension(engine: IEngine): void {
  if (registeredEngines.has(engine)) {
    return;
  }

  let sequence = 0,
    layoutRevision = 0,
    position: { x: number; y: number } | undefined,
    downPosition: { x: number; y: number } | undefined,
    clickPosition: { x: number; y: number } | undefined,
    inside = false,
    clicking = false,
    interactionId = 0,
    clickTime: number | undefined;

  const interactivityExtension: WorkerHostExtension = {
    id: "interactivity",
    message(message): void {
      if (message["type"] !== "worker-pointer-state" || typeof globalThis.CustomEvent !== "function") {
        return;
      }

      globalThis.dispatchEvent(
        new globalThis.CustomEvent("tsparticles-worker-pointer-state", {
          detail: {
            status: message["status"],
            position: message["position"],
            inside: message["inside"],
          },
        }),
      );
    },
  };

  registerWorkerHostExtension(engine, interactivityExtension);
  registerWorkerRuntimeExtension(engine, {
    id: interactivityExtension.id,
    message(context, type, message): void {
      if (type !== "pointer" || typeof message !== "object" || message === null || !("record" in message)) {
        return;
      }

      const record = (message as { record: WorkerPointerRecord }).record,
        container = context.container as Pick<InteractivityRuntimeContainer, "actualOptions" | "interactionManager">,
        manager = container.interactionManager;

      if (record.sequence < sequence || record.layoutRevision < layoutRevision) {
        return;
      }

      sequence = record.sequence;
      layoutRevision = record.layoutRevision;

      if (record.kind === "leave") {
        inside = false;
        clicking = false;
        position = undefined;
        downPosition = undefined;
        clickPosition = undefined;

        if (manager) {
          const mouse = manager.interactivityData.mouse;

          mouse.inside = false;
          mouse.position = undefined;
          mouse.clicking = false;
          mouse.downPosition = undefined;
          manager.interactivityData.status = "pointerleave";
        }
      } else if (record.x !== undefined && record.y !== undefined) {
        inside = true;
        position = { x: record.x, y: record.y };

        if (manager) {
          manager.interactivityData.mouse.position = { ...position };
          manager.interactivityData.mouse.inside = true;

          switch (record.kind) {
            case "move":
              manager.interactivityData.status = "pointermove";
              break;
            case "down":
              manager.interactivityData.status = "pointerdown";
              break;
            case "up":
              manager.interactivityData.status = "pointerup";
              break;
          }
        }

        if (record.kind === "down") {
          clicking = true;
          downPosition = { ...position };
          interactionId = record.interactionId ?? interactionId + 1;

          if (manager) {
            manager.interactivityData.mouse.clicking = true;
            manager.interactivityData.mouse.downPosition = { ...position };
          }
        } else if (record.kind === "up") {
          clickPosition = { ...position };
          clicking = false;
          clickTime = record.clickTime ?? performance.now();

          if (manager) {
            const mouse = manager.interactivityData.mouse,
              onClick = container.actualOptions.interactivity?.events.onClick;

            mouse.clicking = false;
            mouse.clickPosition = { ...position };
            mouse.clickTime = clickTime;

            const modes = typeof onClick?.mode === "string" ? [onClick.mode] : (onClick?.mode ?? []);

            if (onClick?.enable !== false) {
              for (const mode of modes) {
                manager.handleClickMode(mode);
              }
            }
          }
        }
      }

      context.postMessage({
        type: "worker-pointer-state",
        status: manager?.interactivityData.status,
        position,
        inside,
      });
    },
    snapshot(): unknown {
      return {
        clicking,
        clickTime,
        clickPosition,
        downPosition,
        inside,
        interactionId,
        layoutRevision,
        position,
        sequence,
      };
    },
  });
  registeredEngines.add(engine);
}
