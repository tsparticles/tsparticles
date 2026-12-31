import { ErrorCodes, getErrorMessage } from "../../Utils/ErrorUtils.js";
import type {
  IColorManager,
  IColorManagerRegistrar,
  IEngine,
  IParticleOptionsLoader,
  RecursivePartial,
} from "@tsparticles/core";
import { canvasOwner, transferredCanvasKey } from "../Canvas/CanvasOwnership.js";
import { getCanvasFromContainer, getDomContainer } from "../../Utils/Utils.js";
import { loadMinIndex, loadRandomFactor, none, one, removeDeleteCount, removeMinIndex } from "../Utils/Constants.js";
import type { Container } from "../Container/Container.js";
import type { CustomEventArgs } from "../../Types/CustomEventArgs.js";
import type { CustomEventListener } from "../../Types/CustomEventListener.js";
import { EventDispatcher } from "../../Utils/EventDispatcher.js";
import type { ILoadParams } from "../Interfaces/ILoadParams.js";
import type { ILoadRequest } from "../Interfaces/ILoadRequest.js";
import type { ILogger } from "../../Utils/LogUtils.js";
import type { IParticlesOptions } from "../../Options/Interfaces/Particles/IParticlesOptions.js";
import { PluginManager } from "./PluginManager.js";
import { captureCanvasMetrics } from "../Canvas/CanvasMetrics.js";
import { loadParticlesOptions as createParticlesOptions } from "../../Utils/ParticlesOptionsLoader.js";
import { getRandomValue } from "../../Utils/RandomUtils.js";
import { selectLoadOptions } from "./selectLoadOptions.js";

interface CanvasOwnership {
  [canvasOwner]?: Container;
  [transferredCanvasKey]?: OffscreenCanvas & CanvasOwnership;
}

declare const __VERSION__: string;

type OwnedCanvas = (HTMLCanvasElement | OffscreenCanvas) & CanvasOwnership;

/**
 * An application-owned engine with independent containers and registrations.
 * Initializes {@link Container} instances,
 * and for Plugins class responsible for every external feature
 */
/* The engine surface groups its service APIs with the existing engine API. */
export class Engine implements IColorManagerRegistrar, IEngine, IParticleOptionsLoader {
  /** The plugin manager */
  readonly pluginManager = new PluginManager(this);
  #anonymousElementId = 0;
  readonly #anonymousElementIds = new WeakMap<HTMLElement, string>();

  readonly #colorManagers = new Map<string, IColorManager>();

  /**
   * Contains all the {@link Container} instances of the current engine instance
   */
  readonly #domArray: Container[] = [];

  readonly #eventDispatcher = new EventDispatcher();

  /**
   * Checks if the engine instance is initialized
   */
  #initialized = false;

  readonly #loadAbortControllers = new Map<string, AbortController>();

  #loadSequence = 0;

  readonly #loadSequences = new Map<string, number>();

  readonly #logger: ILogger = this.#makeLogger();

  #random: () => number = Math.random;

  readonly #scheduledFrames = new Map<number, (handle: number) => void>();

  /**
   * The container instances
   * @returns the instances loaded in the engine
   */
  get items(): Container[] {
    return this.#domArray;
  }

  /**
   * The engine version
   * @returns the version string
   */
  get version(): string {
    return __VERSION__;
  }

  /** Registers a color manager owned by this engine. */
  addColorManager(name: string, manager: IColorManager): void {
    if (this.pluginManager.initialized) {
      throw new Error(getErrorMessage(ErrorCodes.pluginRegisterAfterLoad));
    }

    this.#colorManagers.set(name, manager);
  }

  /**
   * Adds a listener to the specified event
   * @param type - The event to listen to
   * @param listener - The listener of the specified event
   */
  addEventListener(type: string, listener: CustomEventListener): void {
    this.#eventDispatcher.addEventListener(type, listener);
  }

  /** Schedules a callback using this engine's frame scheduler. */
  animate(callback: FrameRequestCallback): number {
    let handle = -1;
    const cancel = this.#cancelFrame;

    handle = this.#nextFrame(timestamp => {
      this.#scheduledFrames.delete(handle);
      callback(timestamp);
    });
    this.#scheduledFrames.set(handle, cancel);

    return handle;
  }

  /** Cancels a frame handle owned by this engine. */
  cancelAnimation(handle: number): void {
    const cancel = this.#scheduledFrames.get(handle);

    if (!cancel) {
      return;
    }

    this.#scheduledFrames.delete(handle);
    cancel(handle);
  }

  /**
   * @param pluginVersion - the plugin version to check against
   */
  /**
   * Checks if a plugin version matches the engine version
   * @param pluginVersion - the version to check
   */
  checkVersion(pluginVersion: string): void {
    if (this.version === pluginVersion) {
      return;
    }

    throw new Error(getErrorMessage(ErrorCodes.engineVersionMismatch, this.version, pluginVersion));
  }

  /**
   * Dispatches an event that will be listened from listeners
   * @param type - The event to dispatch
   * @param args - The event parameters
   */
  dispatchEvent(type: string, args?: CustomEventArgs): void {
    this.#eventDispatcher.dispatchEvent(type, args);
  }

  /** Resolves a color manager registered with this engine. */
  getColorManager(name: string): IColorManager | undefined {
    return this.#colorManagers.get(name);
  }

  /** Iterates color managers registered with this engine. */
  getColorManagers(): IterableIterator<IColorManager> {
    return this.#colorManagers.values();
  }

  /** Returns this engine's mutable logger object. */
  getLogger(): ILogger {
    return this.#logger;
  }

  /** Returns a random value in [0, 1); non-finite source values map to 0. */
  getRandom(): number {
    return getRandomValue(this.#random);
  }

  /** Returns a stable provider that always uses this engine's current random source. */
  getRandomFn(): () => number {
    return this.#randomProvider;
  }

  /**
   * init method, used by imports
   */
  async init(): Promise<void> {
    if (this.#initialized) {
      return;
    }

    await this.pluginManager.init();

    this.#initialized = true;
  }

  /**
   * Retrieves a {@link Container} from all the objects loaded
   * @param index - The object index
   * @returns The {@link Container} object at specified index, if present or not destroyed, otherwise undefined
   */
  item(index: number): Container | undefined {
    const items = this.items,
      item = items[index];

    if (item?.destroyed) {
      items.splice(index, removeDeleteCount);

      return;
    }

    return item;
  }

  /**
   * Loads the provided options to create a {@link Container} object.
   * @param params - The particles container params {@link ILoadParams} object
   * @returns A Promise with the {@link Container} object created
   */
  async load(params: ILoadParams): Promise<Container | undefined> {
    const request = await this.prepareLoad(params);

    return request ? this.continueLoad(request) : undefined;
  }

  /**
   * Admits a load and resolves its source before any canvas ownership or transfer.
   * @param params - the public load parameters
   * @returns the admitted request, or undefined if it is superseded or cancelled
   */
  async prepareLoad(params: ILoadParams): Promise<ILoadRequest | undefined> {
    const element = params.element,
      canvasMetrics =
        params.canvasMetrics === undefined ? undefined : captureCanvasMetrics(params.canvasMetrics, element);
    let domSourceElement: HTMLElement | undefined;

    if (typeof HTMLElement !== "undefined" && element instanceof HTMLElement) {
      domSourceElement = element;
    }

    /* the sequence is assigned before the first await, so the loads are ordered by when they were requested */
    const id =
        params.id ??
        (domSourceElement ? this.#getElementId(domSourceElement) : undefined) ??
        `tsparticles${Math.floor(this.getRandom() * loadRandomFactor).toString()}`,
      generation = ++this.#loadSequence;

    this.#loadAbortControllers.get(id)?.abort();

    const loadController = typeof AbortController === "undefined" ? undefined : new AbortController();

    this.#loadSequences.set(id, generation);

    if (loadController) {
      this.#loadAbortControllers.set(id, loadController);
    }

    const isCurrent = (): boolean => !loadController?.signal.aborted && this.#loadSequences.get(id) === generation;

    let admitted = false;

    try {
      await this.init();

      if (!isCurrent()) {
        return undefined;
      }

      const selectedOptions = await selectLoadOptions(this, params, isCurrent, loadController?.signal);

      if (!isCurrent()) {
        return undefined;
      }

      admitted = true;

      return {
        allowCanvasTransfer: true,
        canvasMetrics,
        element,
        generation,
        id,
        isCurrent,
        selectedOptions,
        signal: loadController?.signal,
      };
    } finally {
      if (!admitted && this.#loadSequences.get(id) === generation) {
        this.#loadSequences.delete(id);

        if (this.#loadAbortControllers.get(id)?.signal === loadController?.signal) {
          this.#loadAbortControllers.delete(id);
        }
      }
    }
  }

  /**
   * Releases the admission owned by an admitted load without starting a container.
   * @param request - the admitted load request
   */
  // eslint-disable-next-line @typescript-eslint/member-ordering
  cancelLoad(request: ILoadRequest): void {
    const { generation, id, signal } = request;

    if (this.#loadSequences.get(id) === generation) {
      this.#loadSequences.delete(id);
    }

    const loadController = this.#loadAbortControllers.get(id);

    if (loadController?.signal === signal) {
      this.#loadAbortControllers.delete(id);
    }
  }

  /**
   * Continues an admitted load locally using the already-selected options.
   * @param request - the admitted load request
   * @returns the local container, or undefined if the request is superseded or destroyed
   */

  async continueLoad(request: ILoadRequest): Promise<Container | undefined> {
    const { allowCanvasTransfer = true, canvasMetrics, element, generation, id, isCurrent, selectedOptions } = request;

    if (!isCurrent() || this.#loadSequences.get(id) !== generation) {
      return undefined;
    }

    let domSourceElement: HTMLElement | undefined;

    if (typeof HTMLElement !== "undefined" && element instanceof HTMLElement) {
      domSourceElement = element;
    }

    try {
      const { Container } = await import("../Container/Container.js");

      if (!isCurrent() || this.#loadSequences.get(id) !== generation) {
        return undefined;
      }

      const sourceCanvas: OwnedCanvas =
          typeof OffscreenCanvas !== "undefined" && element instanceof OffscreenCanvas
            ? element
            : getCanvasFromContainer(getDomContainer(id, domSourceElement)),
        owner = sourceCanvas[canvasOwner] ?? sourceCanvas[transferredCanvasKey]?.[canvasOwner];

      if (owner && !owner.destroyed && (!this.items.includes(owner) || owner.id.description !== id)) {
        throw new Error("This canvas is already owned by another engine.");
      }

      let ownedRenderCanvas: OwnedCanvas | undefined;

      /* elements */
      const { items } = this,
        oldIndex = items.findIndex(v => v.id.description === id),
        oldItem = oldIndex >= loadMinIndex ? this.item(oldIndex) : undefined,
        oldWasPlaying = (oldItem?.animationStatus && oldItem.options.autoPlay) ?? false,
        newItem = new Container({
          canvasMetrics,
          engine: this,
          dispatchCallback: (eventType, args): void => {
            this.dispatchEvent(eventType, args);
          },
          id,
          onDestroy: (remove): void => {
            if (sourceCanvas[canvasOwner] === newItem) {
              Reflect.deleteProperty(sourceCanvas, canvasOwner);
            }

            if (ownedRenderCanvas?.[canvasOwner] === newItem) {
              Reflect.deleteProperty(ownedRenderCanvas, canvasOwner);
            }

            if (!remove) {
              return;
            }

            const mainArr = this.items,
              idx = mainArr.indexOf(newItem);

            if (idx >= removeMinIndex) {
              mainArr.splice(idx, removeDeleteCount);
            }
          },
          pluginManager: this.pluginManager,
          sourceOptions: selectedOptions,
        });

      if (oldIndex >= loadMinIndex) {
        if (oldItem && !oldItem.destroyed && oldWasPlaying) {
          oldItem.pause();
        }

        oldItem?.canvas.stop();

        items.splice(oldIndex, oldItem ? one : none, newItem);
      } else {
        items.push(newItem);
      }

      /* Canvas setup and start share the same failure cleanup boundary. */
      try {
        sourceCanvas[canvasOwner] = newItem;
        newItem.canvas.loadCanvas(sourceCanvas, allowCanvasTransfer);
        ownedRenderCanvas = newItem.canvas.renderCanvas;
        if (ownedRenderCanvas) {
          ownedRenderCanvas[canvasOwner] = newItem;
        }
        await newItem.start();

        if (!isCurrent() || this.#loadSequences.get(id) !== generation) {
          try {
            newItem.destroy(false);
          } catch (error: unknown) {
            this.getLogger().warning("Error cleaning up superseded container load", error);
          }

          return undefined;
        }
      } catch (error) {
        try {
          newItem.destroy(false);
        } catch (cleanupError: unknown) {
          this.getLogger().warning("Error cleaning up a failed container load", cleanupError);
        } finally {
          const failedIndex = items.indexOf(newItem);

          if (failedIndex >= loadMinIndex) {
            items.splice(failedIndex, removeDeleteCount);
          }

          if (oldItem && !oldItem.destroyed) {
            items.splice(Math.min(oldIndex, items.length), none, oldItem);

            if (sourceCanvas[canvasOwner] === undefined || sourceCanvas[canvasOwner] === newItem) {
              sourceCanvas[canvasOwner] = oldItem;
            }

            const oldRenderCanvas = oldItem.canvas.renderCanvas as OwnedCanvas | undefined;

            if (
              oldRenderCanvas &&
              (oldRenderCanvas[canvasOwner] === undefined || oldRenderCanvas[canvasOwner] === newItem)
            ) {
              oldRenderCanvas[canvasOwner] = oldItem;
            }

            try {
              oldItem.canvas.init();
            } catch (cleanupError: unknown) {
              this.getLogger().warning("Error restoring the previous container canvas", cleanupError);
            }

            if (oldWasPlaying) {
              oldItem.play(true);
            }
          }
        }

        throw error;
      }

      if (newItem.destroyed) {
        /* the container was destroyed before start() completed, so do not return it */
        return undefined;
      }

      if (oldItem && !oldItem.destroyed) {
        try {
          oldItem.destroy(false);
        } catch (error: unknown) {
          this.getLogger().warning("Error cleaning up the replaced container", error);
        }
      }

      return newItem;
    } finally {
      /* a newer load for the same id keeps its own entry, which must not be cleared here */
      if (this.#loadSequences.get(id) === generation) {
        this.#loadSequences.delete(id);
      }

      const loadController = this.#loadAbortControllers.get(id);

      if (loadController?.signal === request.signal) {
        this.#loadAbortControllers.delete(id);
      }
    }
  }

  /** Creates particle options with this engine's plugin and updater hooks. */
  loadParticlesOptions(container: unknown, ...sourceOptions: unknown[]): IParticlesOptions {
    return createParticlesOptions(
      this.pluginManager,
      container as Container,
      ...(sourceOptions as RecursivePartial<IParticlesOptions | undefined>[]),
    );
  }

  /**
   * Reloads all existing tsParticles loaded instances
   * @param refresh - should refresh the dom after reloading
   */
  async refresh(refresh = true): Promise<void> {
    if (!refresh) {
      return;
    }

    await Promise.all(this.items.map(t => t.refresh()));
  }

  /**
   * Removes a listener from the specified event
   * @param type - The event to stop listening to
   * @param listener - The listener of the specified event
   */
  removeEventListener(type: string, listener: CustomEventListener): void {
    this.#eventDispatcher.removeEventListener(type, listener);
  }

  /**
   * Replaces the frame scheduler for this engine only. Callback timestamps must use the same high-resolution time domain as requestAnimationFrame.
   */
  setAnimationFunctions(nextFrame: (callback: FrameRequestCallback) => number, cancel: (handle: number) => void): void {
    this.#nextFrame = nextFrame;
    this.#cancelFrame = cancel;
  }

  /** Applies logger overrides to this engine, leaving the supplied object untouched. */
  setLogger(logger: Partial<ILogger>): void {
    Object.assign(this.#logger, this.#makeLogger({ ...this.#logger, ...logger }));
  }

  /**
   * Sets the random source used by this engine. It is called once per random request; call counts are not a cross-version contract. Pass undefined to restore Math.random.
   */
  setRandom(rnd: () => number = Math.random): void {
    this.#random = rnd;
  }

  #cancelFrame: (handle: number) => void = (handle: number): void => {
    cancelAnimationFrame(handle);
  };

  #getAnonymousElementId(element: HTMLElement): string {
    let id = this.#anonymousElementIds.get(element);

    if (!id) {
      id = `tsparticles${Math.floor(this.getRandom() * loadRandomFactor).toString()}_${this.#anonymousElementId++}`;
      this.#anonymousElementIds.set(element, id);
    }

    return id;
  }

  #getElementId(element: HTMLElement): string {
    return element.id.length ? element.id : this.#getAnonymousElementId(element);
  }

  #makeLogger(logger: Partial<ILogger> = {}): ILogger {
    const codedErrorPattern = /^\[tsParticles Error (TSP-\d+)\]\s*/,
      wrap =
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        <T extends unknown[]>(fn: (this: void, ...args: T) => void) =>
          (...args: T): void => {
            fn(...args);
          },
      defaults: ILogger = {
        /* eslint-disable-next-line no-console */
        debug: wrap(console.debug),
        error: (message?: unknown, ...optionalParams: unknown[]) => {
          if (typeof message === "string") {
            const match = codedErrorPattern.exec(message);

            if (match?.[1]) {
              /* eslint-disable-next-line no-console */
              console.error(`tsParticles - ${match[1]} - ${message.slice(match[0].length)}`, ...optionalParams);

              return;
            }
          }

          /* eslint-disable-next-line no-console */
          console.error(`tsParticles - Error - ${String(message)}`, ...optionalParams);
        },
        /* eslint-disable-next-line no-console */
        info: wrap(console.info),
        /* eslint-disable-next-line no-console */
        log: wrap(console.log),
        /* eslint-disable-next-line no-console */
        trace: wrap(console.trace),
        /* eslint-disable-next-line no-console */
        verbose: wrap(console.log),
        /* eslint-disable-next-line no-console */
        warning: wrap(console.warn),
      };

    return {
      debug: logger.debug ? wrap(logger.debug) : defaults.debug,
      error: logger.error ? wrap(logger.error) : defaults.error,
      info: logger.info ? wrap(logger.info) : defaults.info,
      log: logger.log ? wrap(logger.log) : defaults.log,
      trace: logger.trace ? wrap(logger.trace) : defaults.trace,
      verbose: logger.verbose ? wrap(logger.verbose) : defaults.verbose,
      warning: logger.warning ? wrap(logger.warning) : defaults.warning,
    };
  }

  #nextFrame: (callback: FrameRequestCallback) => number = (callback: FrameRequestCallback): number =>
    requestAnimationFrame(callback);

  readonly #randomProvider = (): number => this.getRandom();
}
