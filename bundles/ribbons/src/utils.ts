import type { Container, Engine, ISourceOptions } from "@tsparticles/engine";
import { type WorkerSceneHandle, type createSceneHost, isWorkerSceneHandle } from "@tsparticles/worker/host";
import type { EmitterContainer } from "@tsparticles/plugin-emitters";
import { RibbonsOptions } from "./RibbonsOptions.js";
import type { RibbonsParams } from "./RibbonsParams.js";

const sizeFactor = 8,
  emitterTop = 0,
  ids = new Map<
    string,
    Container | WorkerSceneHandle | Promise<Container | WorkerSceneHandle | undefined> | undefined
  >();

let nextCanvasId = 0;

/**
 * Gets the identifier for a ribbons canvas, generating one when needed
 * @param engine - The engine used to find existing container identifiers
 * @param canvas - The canvas to identify
 * @returns The canvas identifier
 */
export function getRibbonsId(engine: Engine, canvas?: HTMLCanvasElement | null): string {
  if (!canvas) {
    return "ribbons";
  }

  const id = canvas.getAttribute("id");

  if (id !== null) {
    return id;
  }

  let generatedId: string;

  do {
    generatedId = `ribbons-${++nextCanvasId}`;
  } while (
    ids.has(generatedId) ||
    canvas.ownerDocument.getElementById(generatedId) !== null ||
    engine.items.some(container => container.id.description === generatedId)
  );

  return generatedId;
}

/**
 * Adds an emitter to the container for ribbon particles
 * @param container - The container to handle
 * @param actualOptions - The actualOptions
 */
export async function addEmitter(
  container: Container | WorkerSceneHandle,
  actualOptions: RibbonsOptions,
): Promise<void> {
  const emitterOptions = {
    startCount: actualOptions.count,
    position: {
      x: actualOptions.positionX,
      y: emitterTop,
    },
    shape: {
      type: "square",
    },
    size: {
      width: actualOptions.emitterSize.width,
      height: actualOptions.emitterSize.height,
    },
    rate: {
      delay: 0,
      quantity: 0,
    },
    life: {
      duration: 0.1,
      count: 1,
    },
    particles: {
      paint: {
        fill: {
          color: {
            value: actualOptions.colors,
          },
          enable: true,
        },
      },
      shape: {
        type: "ribbon",
        options: {
          ribbon: actualOptions.ribbonOptions,
        },
      },
      life: {
        count: 1,
      },
      size: {
        value: sizeFactor * actualOptions.scalar,
      },
      move: {
        direction: "bottom",
        enable: true,
        outModes: {
          top: "none",
          default: "destroy",
        },
        speed: {
          min: 4,
          max: 6,
        },
      },
      roll: {
        enable: false,
      },
      rotate: {
        value: 0,
        move: false,
        animation: {
          enable: false,
        },
      },
      tilt: {
        enable: false,
      },
      wobble: {
        enable: false,
      },
    },
  };

  if (isWorkerSceneHandle(container)) {
    await container.addEmitter(emitterOptions);
  } else if (isEmitterContainer(container)) {
    await container.addEmitter(emitterOptions);
  }
}

function isEmitterContainer(
  container: Container,
): container is Container & { addEmitter: NonNullable<EmitterContainer["addEmitter"]> } {
  return "addEmitter" in container && typeof container.addEmitter === "function";
}

/**
 * Converts ribbons options to tsParticles source options
 * @param actualOptions - The actualOptions
 * @param params - The parameters
 * @returns the converted options
 */
export function convertOptions(actualOptions: RibbonsOptions, params: RibbonsParams): ISourceOptions {
  return {
    worker: actualOptions.worker,
    fullScreen: {
      enable: !params.canvas,
      zIndex: actualOptions.zIndex,
    },
    fpsLimit: 120,
    particles: {
      number: {
        value: 0,
      },
      paint: {
        fill: {
          color: {
            value: actualOptions.colors,
          },
          enable: true,
        },
      },
      shape: {
        type: "ribbon",
        options: {
          ribbon: actualOptions.ribbonOptions,
        },
      },
      size: {
        value: sizeFactor * actualOptions.scalar,
      },
      links: {
        enable: false,
      },
      life: {
        count: 1,
      },
      move: {
        direction: "bottom",
        enable: true,
        outModes: {
          top: "none",
          default: "destroy",
        },
        speed: {
          min: 4,
          max: 6,
        },
      },
      roll: {
        enable: false,
      },
      rotate: {
        value: 0,
        move: false,
        animation: {
          enable: false,
        },
      },
      tilt: {
        enable: false,
      },
      wobble: {
        enable: false,
      },
    },
    motion: {
      disable: actualOptions.disableForReducedMotion,
    },
    emitters: {
      name: "ribbons",
      startCount: actualOptions.count,
      position: {
        x: actualOptions.positionX,
        y: emitterTop,
      },
      shape: {
        type: "square",
      },
      size: {
        width: actualOptions.emitterSize.width,
        height: actualOptions.emitterSize.height,
      },
      rate: {
        delay: 0,
        quantity: 0,
      },
      life: {
        duration: 0.1,
        count: 1,
      },
    },
  };
}

/**
 * @param engine - the engine object
 * @param params - the parameters object used for the ribbons animation
 * @returns the tsParticles Container for more customizations
 */
export async function setRibbons(
  engine: Engine,
  params: RibbonsParams,
  workerHost?: ReturnType<typeof createSceneHost>,
): Promise<Container | WorkerSceneHandle | undefined> {
  const actualOptions = new RibbonsOptions();

  actualOptions.load(params.options);

  let containerOrPromise = ids.get(params.id);

  if (containerOrPromise instanceof Promise) {
    await containerOrPromise;
    containerOrPromise = ids.get(params.id);
  }

  const container = containerOrPromise as Container | WorkerSceneHandle | undefined;

  if (container && !container.destroyed) {
    if (isWorkerSceneHandle(container)) {
      await addEmitter(container, actualOptions);

      return container;
    } else if (isEmitterContainer(container)) {
      await addEmitter(container, actualOptions);

      return container;
    }
  }

  const create = async (): Promise<Container | WorkerSceneHandle | undefined> => {
      const particlesOptions = convertOptions(actualOptions, params),
        loadParams = {
          id: params.id,
          element: params.canvas,
          options: particlesOptions,
        },
        newContainer =
          actualOptions.worker && workerHost ? await workerHost.load(loadParams) : await engine.load(loadParams);

      ids.set(params.id, newContainer);

      return newContainer;
    },
    createPromise = create();

  ids.set(params.id, createPromise);

  return createPromise;
}
