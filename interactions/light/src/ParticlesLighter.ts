import {
  type IColorProvider,
  isInArray,
  rangeColorToOklch,
} from "@tsparticles/core";
import {
  type IInteractivityData,
  ParticlesInteractorBase,
} from "@tsparticles/plugin-interactivity";
import type { LightContainer, LightParticle } from "./Types.js";
import { drawParticleShadow, lightMode } from "./Utils.js";

/** Particles lighter interactor */
export class ParticlesLighter extends ParticlesInteractorBase<
  LightContainer,
  LightParticle
> {
  readonly maxDistance;

  readonly #pluginManager: IColorProvider;

  constructor(pluginManager: IColorProvider, container: LightContainer) {
    super(container);

    this.#pluginManager = pluginManager;
    this.maxDistance = 0;
  }

  clear(): void {
    // do nothing
  }

  init(): void {
    // do nothing
  }

  interact(
    particle: LightParticle,
    interactivityData: IInteractivityData,
  ): void {
    const container = this.container,
      options = container.actualOptions;

    if (
      !options.interactivity?.events.onHover.enable ||
      interactivityData.status !== "pointermove"
    ) {
      return;
    }

    const mousePos = interactivityData.mouse.position;

    if (!mousePos) {
      return;
    }

    container.canvas.render.draw((ctx) => {
      drawParticleShadow(container, ctx, particle, mousePos);
    });
  }

  isEnabled(
    particle: LightParticle,
    interactivityData: IInteractivityData,
  ): boolean {
    const interactivity = particle.interactivity,
      mouse = interactivityData.mouse,
      events = interactivity.events;

    if (!(events.onHover.enable && mouse.position)) {
      return false;
    }

    const res = isInArray(lightMode, events.onHover.mode);

    if (res && interactivity.modes.light) {
      const shadowOptions = interactivity.modes.light.shadow;

      particle.lightShadow = rangeColorToOklch(
        this.#pluginManager,
        shadowOptions.color,
      );
    }

    return res;
  }

  override reset(): void {
    // Keep the reset-phase isEnabled call that samples the particle shadow.
  }
}
