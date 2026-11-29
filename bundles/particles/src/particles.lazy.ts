import {
  type Engine,
  type RecursivePartial,
  isString,
} from "@tsparticles/engine/lazy";
import type { IParticlesOptions } from "./IParticlesOptions.js";
import type { ParticlesApi } from "./types.js";
import type { ParticlesInstance } from "./ParticlesInstance.js";
import { getParticlesInstance } from "./utils.js";

declare const __VERSION__: string;

/** Creates an animation API bound to the supplied engine.
 * @param tsParticles - the application-owned engine
 * @returns the animation API
 */
export function createParticles(tsParticles: Engine): ParticlesApi {
  let initPromise: Promise<void> | null = null;

  /**
   * Initializes all required plugins for the particles bundle
   * @param engine - The engine to register plugins with
   */
  async function doInitPlugins(engine: Engine): Promise<void> {
    engine.checkVersion(__VERSION__);

    await engine.pluginManager.register(async (e) => {
      // The callback uses this live Engine instance, though register types it as IEngine.
      const [
          { loadBasic },
          { loadInteractivityPlugin },
          { loadParticlesCollisionsInteraction },
          { loadParticlesLinksInteraction },
        ] = await Promise.all([
          import("@tsparticles/basic/lazy"),
          import("@tsparticles/plugin-interactivity/lazy"),
          import("@tsparticles/interaction-particles-collisions/lazy"),
          import("@tsparticles/interaction-particles-links/lazy"),
        ]),
        loadParticlesInteractivity = async (e: Engine): Promise<void> => {
          await loadInteractivityPlugin(e);

          await Promise.all([
            loadParticlesCollisionsInteraction(e),
            loadParticlesLinksInteraction(e),
          ]);
        };

      await Promise.all([
        loadBasic(e as Engine),
        loadParticlesInteractivity(e as Engine),
      ]);
    });
  }

  /**
   * Ensures plugins are initialized only once
   * @param engine - The engine to register plugins with
   * @returns The initialization promise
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
   * Creates a particles animation
   * @param idOrOptions - The id or options for the animation
   * @param sourceOptions - The animation options when providing an id
   * @returns The particles instance
   */
  async function particles(
    idOrOptions?: string | RecursivePartial<IParticlesOptions>,
    sourceOptions?: RecursivePartial<IParticlesOptions>,
  ): Promise<ParticlesInstance | undefined> {
    await initPlugins(tsParticles);

    let id: string, options: RecursivePartial<IParticlesOptions>;

    if (isString(idOrOptions)) {
      id = idOrOptions;
      options = sourceOptions ?? {};
    } else {
      id = "particles";
      options = idOrOptions ?? {};
    }

    return getParticlesInstance(tsParticles, id, options);
  }

  /**
   * Creates a particles animation on the given canvas
   * @param canvas - The canvas
   * @param options - The options to handle
   * @returns A promise
   */
  particles.create = async (
    canvas?: HTMLCanvasElement | null,
    options?: RecursivePartial<IParticlesOptions>,
  ): Promise<ParticlesInstance | undefined> => {
    await initPlugins(tsParticles);

    const id = canvas?.id ?? "particles";

    return getParticlesInstance(
      tsParticles,
      id,
      options ?? {},
      canvas ?? undefined,
    );
  };

  /** Initializes the particles plugins without creating an animation */
  particles.init = async (): Promise<void> => {
    await initPlugins(tsParticles);
  };

  /** The particles bundle version */
  particles.version = __VERSION__;

  return particles;
}
