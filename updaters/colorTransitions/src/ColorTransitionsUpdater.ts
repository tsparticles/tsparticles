import type {
  ColorTransitionsContainer,
  ColorTransitionsParticle,
  ColorTransitionsParticlesOptions,
  IColorTransitionChannelState,
  IColorTransitionStopState,
  IColorTransitionsParticlesOptions,
  IParticleLifeState,
  IParticleLifetimeColorTransitions,
} from "./Types.js";
import {
  type IDelta,
  type RecursivePartial,
  identity,
  millisecondsToSeconds,
  none,
  rangeColorToOklch,
} from "@tsparticles/core";
import { applyProgressOffset, getElapsedProgress, getLifeProgress, interpolateStops } from "./Utils.js";
import type { ColorTransitionStop } from "./Options/Classes/ColorTransitionStop.js";
import { ColorTransitions } from "./Options/Classes/ColorTransitions.js";

const modifierId = "colorTransitions",
  standaloneDuration = millisecondsToSeconds,
  transitionPriority = -1;

/** Color transitions updater plugin */
export class ColorTransitionsUpdater {
  readonly #engine;

  constructor(container: ColorTransitionsContainer) {
    this.#engine = container.engine;
  }

  /** Initializes the particle color transitions */
  init(particle: ColorTransitionsParticle): void {
    // Pooled particles may have used a different set of options in their previous life.
    particle.colorTransitions = undefined;
    particle.removeModifier(modifierId);

    const lifetime = particle.options.colorTransitions?.lifetime;

    if (!lifetime?.enable) {
      return;
    }

    const engine = this.#engine,
      resolveStops = (stops: ColorTransitionStop[]): IColorTransitionStopState[] => {
        const resolved: IColorTransitionStopState[] = [];

        for (const stop of stops) {
          const color = rangeColorToOklch(engine, stop.value, particle.id, particle.options.reduceDuplicates);

          if (color) {
            resolved.push({ color, offset: stop.offset });
          }
        }

        return resolved.sort((a, b) => a.offset - b.offset);
      },
      sharedStops = resolveStops(lifetime.stops),
      state: IParticleLifetimeColorTransitions = {
        duration: lifetime.duration === undefined ? undefined : lifetime.duration * millisecondsToSeconds,
        enable: true,
        offset: none,
        time: none,
      },
      resolveChannel = (stops: ColorTransitionStop[] | undefined): IColorTransitionChannelState | undefined => {
        const resolved = stops?.length ? resolveStops(stops) : sharedStops;

        if (!resolved.length) {
          return undefined;
        }

        const result = { a: identity, c: none, h: none, l: none },
          getProgress = (): number | undefined => this.#getProgress(particle, state);
        let lastProgress: number | undefined, current: IColorTransitionChannelState["current"];

        return {
          // Read the life clock when the color is consumed, so updater registration order
          // and whether the particle is drawn have no effect on the color seen by interactions.
          get current() {
            const progress = getProgress();

            if (progress !== lastProgress) {
              current =
                progress === undefined
                  ? undefined
                  : interpolateStops(resolved, applyProgressOffset(progress, state.offset), result);
              lastProgress = progress;
            }

            return current;
          },
          stops: resolved,
        };
      };

    state.fill = resolveChannel(lifetime.fill?.stops);
    state.stroke = resolveChannel(lifetime.stroke?.stops);

    if (!state.fill && !state.stroke) {
      return;
    }

    state.offset = lifetime.sync ? none : engine.getRandom();
    particle.colorTransitions = { lifetime: state };
    particle.addModifier({
      get enabled() {
        return state.enable;
      },
      get fillColor() {
        return state.fill?.current;
      },
      id: modifierId,
      priority: transitionPriority,
      get strokeColor() {
        return state.stroke?.current;
      },
    });
  }

  /** Checks if color transitions are enabled */
  isEnabled(particle: ColorTransitionsParticle): boolean {
    return !particle.destroyed && !particle.spawning && !!particle.colorTransitions?.lifetime.enable;
  }

  /** Loads the color transitions options */
  loadOptions(
    options: ColorTransitionsParticlesOptions,
    ...sources: (RecursivePartial<IColorTransitionsParticlesOptions> | undefined)[]
  ): void {
    for (const source of sources) {
      if (!source?.colorTransitions) {
        continue;
      }

      options.colorTransitions ??= new ColorTransitions(message => {
        this.#engine.getLogger().warning(message);
      });
      options.colorTransitions.load(source.colorTransitions);
    }
  }

  /** Advances the standalone clock when no finite life clock is available. */
  update(particle: ColorTransitionsParticle, delta: IDelta): void {
    const state = particle.colorTransitions?.lifetime;

    if (
      state &&
      this.isEnabled(particle) &&
      !this.#getLifeClock(particle) &&
      delta.value > none &&
      Number.isFinite(delta.value)
    ) {
      state.time += delta.value;
    }
  }

  #getLifeClock(particle: ColorTransitionsParticle): IParticleLifeState | undefined {
    const life = particle.life;

    return life &&
      life.duration > none &&
      Number.isFinite(life.duration) &&
      this.#engine.pluginManager.initializers.updaters.has("life")
      ? life
      : undefined;
  }

  #getProgress(particle: ColorTransitionsParticle, state: IParticleLifetimeColorTransitions): number | undefined {
    const life = this.#getLifeClock(particle);

    return life
      ? getLifeProgress(life, state.duration)
      : getElapsedProgress(state.time, state.duration ?? standaloneDuration);
  }
}
