import type { ConfettiApi, ConfettiFirstParam, ConfettiFunc, ConfettiScene } from "./types.js";

import { type Engine, type RecursivePartial, isString } from "@tsparticles/engine";
import type { EmittersEngine } from "@tsparticles/plugin-emitters";
import type { IConfettiOptions } from "./IConfettiOptions.js";
import { createConfettiWorkerProfile } from "./worker-profile.js";
import { createSceneHost } from "@tsparticles/worker/host";
import { loadBasic } from "@tsparticles/basic";
import { loadCardSuitsShape } from "@tsparticles/shape-cards/suits";
import { loadEmittersPluginSimple } from "@tsparticles/plugin-emitters/plugin";
import { loadEmojiShape } from "@tsparticles/shape-emoji";
import { loadHeartShape } from "@tsparticles/shape-heart";
import { loadImageShape } from "@tsparticles/shape-image";
import { loadLifeUpdater } from "@tsparticles/updater-life";
import { loadMotionPlugin } from "@tsparticles/plugin-motion";
import { loadPolygonShape } from "@tsparticles/shape-polygon";
import { loadRollUpdater } from "@tsparticles/updater-roll";
import { loadRotateUpdater } from "@tsparticles/updater-rotate";
import { loadSquareShape } from "@tsparticles/shape-square";
import { loadStarShape } from "@tsparticles/shape-star";
import { loadTiltUpdater } from "@tsparticles/updater-tilt";
import { loadWobbleUpdater } from "@tsparticles/updater-wobble";
import { setConfetti } from "./utils.js";

declare const __VERSION__: string;

/** Creates an animation API bound to the supplied engine.
 * @param engine - the application-owned engine
 * @returns the animation API
 */
export function createConfetti(engine: Engine): ConfettiApi {
  let initPromise: Promise<void> | null = null;
  const workerHost = createSceneHost({
    engine: engine,
    profile: createConfettiWorkerProfile(),
  });

  /**
   * Initializes all required plugins for the confetti bundle
   * @param engine - The engine to register plugins with
   * @returns the init plugins promise
   * @internal
   */
  async function doInitPlugins(engine: Engine): Promise<void> {
    engine.checkVersion(__VERSION__);

    await engine.pluginManager.register(async e => {
      await Promise.all([
        loadBasic(e as Engine),
        loadMotionPlugin(e),
        loadEmittersPluginSimple(e as EmittersEngine),
        loadCardSuitsShape(e),
        loadHeartShape(e),
        loadImageShape(e as Parameters<typeof loadImageShape>[0]),
        loadPolygonShape(e),
        loadSquareShape(e),
        loadStarShape(e),
        loadEmojiShape(e),

        loadRotateUpdater(e),
        loadLifeUpdater(e),
        loadRollUpdater(e),
        loadTiltUpdater(e),
        loadWobbleUpdater(e),
      ]);
    });
  }

  /**
   * This function prepares all the plugins needed by the confetti bundle
   * @param engine - The engine to load the shape in
   * @returns the init plugins promise
   * @internal
   */
  async function initPlugins(engine: Engine): Promise<void> {
    if (initPromise) {
      return initPromise;
    }

    initPromise = doInitPlugins(engine).catch((error: unknown) => {
      initPromise = null;
      throw error;
    });

    return initPromise;
  }

  /**
   * @param idOrOptions - the id used for the canvas, or if not using two parameters, the animation configuration object
   * @param confettiOptions - the animation configuration object, this parameter is mandatory only if providing an id
   * @returns the container of the animation, or undefined if no canvas was found
   */
  async function confetti(
    idOrOptions: ConfettiFirstParam,
    confettiOptions?: RecursivePartial<IConfettiOptions>,
  ): Promise<ConfettiScene | undefined> {
    await initPlugins(engine);

    let options: RecursivePartial<IConfettiOptions>, id: string;

    if (isString(idOrOptions)) {
      id = idOrOptions;
      options = confettiOptions ?? {};
    } else {
      id = "confetti";
      options = idOrOptions;
    }

    return setConfetti(
      engine,
      {
        id,
        options,
      },
      workerHost,
    );
  }

  /**
   *
   * @param canvas - The canvas
   * @param options - The options to handle
   * @returns the confetti function to use for the given canvas animations
   */
  confetti.create = async (
    canvas?: HTMLCanvasElement | null,
    options: RecursivePartial<IConfettiOptions> = {},
  ): Promise<ConfettiFunc> => {
    await initPlugins(engine);

    const id = canvas?.getAttribute("id") ?? "confetti";

    canvas?.setAttribute("id", id);

    await setConfetti(
      engine,
      {
        id,
        canvas: canvas ?? undefined,
        options,
      },
      workerHost,
    );

    return async (
      idOrOptions: ConfettiFirstParam,
      confettiOptions?: RecursivePartial<IConfettiOptions>,
    ): Promise<ConfettiScene | undefined> => {
      let subOptions: RecursivePartial<IConfettiOptions>, subId: string;

      if (isString(idOrOptions)) {
        subId = idOrOptions;
        subOptions = confettiOptions ?? options;
      } else {
        subId = id;
        subOptions = idOrOptions;
      }

      return setConfetti(
        engine,
        {
          id: subId,
          canvas: canvas ?? undefined,
          options: subOptions,
        },
        workerHost,
      );
    };
  };

  /** Initializes the confetti plugins without creating an animation */
  confetti.init = async (): Promise<void> => {
    await initPlugins(engine);
  };

  /** The confetti bundle version */
  confetti.version = __VERSION__;

  return confetti;
}
