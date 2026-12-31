import type { Container, Engine, ILoadParams, ILoadRequest } from "@tsparticles/engine";
import { type HostContractRegistry, hostContractRegistry } from "./HostContractRegistry.js";
import type { SceneHostOptions, WorkerProfile, WorkerSceneHandle } from "./WorkerSceneTypes.js";
import { type WorkerHostExtension, getWorkerHostExtensions } from "./WorkerHostExtensions.js";
import { isWorkerSceneHandle } from "./WorkerSceneTypes.js";
import { stripWorkerUnsupportedValues } from "./WorkerSerialization.js";

const workerPreparationTimeout = 8000;

export type ManagedSceneAttacher = (
  engine: Engine,
  profile: WorkerProfile,
  registry: HostContractRegistry,
  request: ILoadRequest,
  workerOptions: { extensions: Record<string, unknown>; options: unknown },
  workerHostExtensions: readonly WorkerHostExtension[],
  onDestroy: (scene: WorkerSceneHandle) => void,
) => Promise<Container | WorkerSceneHandle | undefined>;

export function createSceneHostFacade(
  options: SceneHostOptions,
  attachWorker: ManagedSceneAttacher,
): {
  get(id: string): Container | WorkerSceneHandle | undefined;
  load(params: ILoadParams): Promise<Container | WorkerSceneHandle | undefined>;
} {
  const engine = options.engine,
    workers = new Map<string, WorkerSceneHandle>(),
    workerHostExtensions = getWorkerHostExtensions(engine),
    continueLocal = async (request: ILoadRequest): Promise<Container | WorkerSceneHandle | undefined> => {
      const previous = workers.get(request.id),
        local = await engine.continueLoad(request);

      if (!local) {
        return local;
      }

      if (previous && workers.get(request.id) === previous) {
        try {
          await previous.destroy();
        } catch (error: unknown) {
          engine.getLogger().warning("Error retiring replaced worker scene", error);
        }
      }

      if (workers.get(request.id) === previous) {
        workers.delete(request.id);
      }

      return local;
    },
    registry = options.registry ?? hostContractRegistry;

  for (const extension of workerHostExtensions) {
    extension.register?.(registry);
  }

  return {
    get(id: string): Container | WorkerSceneHandle | undefined {
      return workers.get(id) ?? engine.items.find(item => item.id.description === id);
    },
    async load(params: ILoadParams): Promise<Container | WorkerSceneHandle | undefined> {
      const request = await engine.prepareLoad(params);

      if (!request) {
        return undefined;
      }

      if (request.selectedOptions?.worker !== true || !options.profile) {
        return continueLocal(request);
      }

      const missingRequirements = options.profile.requirements?.filter(
        requirement => requirement.required && !registry.isProvided(requirement.contract),
      );

      if (missingRequirements && missingRequirements.length > 0) {
        const requirement = missingRequirements.at(0);

        if (!requirement) {
          return continueLocal(request);
        }

        const key = `${requirement.contract.id}@${requirement.contract.major.toString()}`;

        engine
          .getLogger()
          .warning(
            `Managed worker provider ${key} is unavailable for ${requirement.optionPath}; using local rendering`,
          );

        return continueLocal({ ...request, allowCanvasTransfer: false });
      }

      if (options.profile.prepare) {
        let prepared: boolean;

        try {
          prepared = await options.profile.prepare(params);
        } catch (error) {
          engine.getLogger().warning("Managed worker preflight failed", error);

          return continueLocal(request);
        }

        if (!prepared) {
          return continueLocal(request);
        }
      }

      if (!request.isCurrent()) {
        return undefined;
      }

      const preparation = typeof AbortController === "undefined" ? undefined : new AbortController(),
        abortPreparation = (): void => preparation?.abort(),
        timer = preparation ? globalThis.setTimeout(abortPreparation, workerPreparationTimeout) : undefined,
        signal = preparation?.signal;

      request.signal?.addEventListener("abort", abortPreparation, { once: true });
      let workerOptions: { extensions: Record<string, unknown>; options: unknown } | undefined;

      try {
        let pluginOptions: unknown = stripWorkerUnsupportedValues(request.selectedOptions);
        const extensionData: Record<string, unknown> = {};

        for (const extension of workerHostExtensions) {
          if (!extension.prepare) {
            continue;
          }

          const extensionResult = await extension.prepare(params, pluginOptions, signal);

          if (extensionResult === undefined || signal?.aborted) {
            pluginOptions = undefined;

            break;
          }

          pluginOptions = extensionResult.options;

          if (extensionResult.data !== undefined) {
            extensionData[extension.id] = extensionResult.data;
          }
        }

        if (pluginOptions !== undefined && !signal?.aborted) {
          workerOptions = { extensions: extensionData, options: pluginOptions };
        }
      } catch (error) {
        if (request.isCurrent()) {
          engine.getLogger().warning("Error preparing managed worker resources", error);
        }
      } finally {
        if (!workerOptions) {
          abortPreparation();
        }
        globalThis.clearTimeout(timer);
        request.signal?.removeEventListener("abort", abortPreparation);
      }

      if (!request.isCurrent()) {
        return undefined;
      }

      if (!workerOptions) {
        return continueLocal({ ...request, allowCanvasTransfer: false });
      }

      const handle = await attachWorker(
        engine,
        options.profile,
        registry,
        request,
        workerOptions,
        workerHostExtensions,
        scene => {
          if (workers.get(scene.id) === scene) {
            workers.delete(scene.id);
          }
        },
      );

      if (isWorkerSceneHandle(handle)) {
        const previous = workers.get(handle.id);

        workers.set(handle.id, handle);

        if (previous && previous !== handle) {
          try {
            await previous.destroy();
          } catch (error: unknown) {
            engine.getLogger().warning("Error retiring replaced worker scene", error);
          }
        }
      }

      return handle;
    },
  };
}
