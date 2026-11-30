import {
  ExternalInteractorBase,
  type IInteractivityData,
  type IModes,
  type InteractivityRuntimeParticle,
  type Modes,
} from "@tsparticles/plugin-interactivity";
import {
  type ICoordinates,
  type IDelta,
  type RecursivePartial,
  isInArray,
  loadOptionProperty,
  minRadius,
} from "@tsparticles/core";
import type { ISlowMode, SlowContainer, SlowMode } from "./Types.js";
import { Slow } from "./Options/Classes/Slow.js";
import { SlowModifier } from "./SlowModifier.js";

const slowMode = "slow";

function getDistance(pointA: ICoordinates, pointB: ICoordinates): number {
  const dx = pointA.x - pointB.x,
    dy = pointA.y - pointB.y;

  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Particle slow manager
 */
export class Slower extends ExternalInteractorBase<
  SlowContainer,
  InteractivityRuntimeParticle
> {
  #maxDistance;
  readonly #modifiers = new WeakMap<
    InteractivityRuntimeParticle,
    SlowModifier
  >();

  constructor(container: SlowContainer) {
    super(container);

    this.#maxDistance = 0;
  }

  get maxDistance(): number {
    return this.#maxDistance;
  }

  override clear(
    particle: InteractivityRuntimeParticle,
    _delta: IDelta,
    force?: boolean,
  ): void {
    const mod = this.#modifiers.get(particle);

    if (mod?.enabled && !force) {
      return;
    }

    particle.removeModifier(slowMode);

    this.#modifiers.delete(particle);
  }

  getOrCreateModifier(particle: InteractivityRuntimeParticle): SlowModifier {
    let mod = this.#modifiers.get(particle);

    if (!mod) {
      mod = new SlowModifier();

      this.#modifiers.set(particle, mod);
    }

    if (particle.getModifier(mod.id) !== mod) {
      /* A pooled particle is recycled after destroy() clears its modifiers, so the
       * cached modifier must be re-attached to keep applying the slow speed factor. */
      particle.addModifier(mod);
    }

    return mod;
  }

  init(): void {
    const container = this.container,
      slow = container.actualOptions.interactivity?.modes.slow;

    if (!slow) {
      return;
    }

    this.#maxDistance = slow.radius;

    container.retina.slowModeRadius = slow.radius * container.retina.pixelRatio;
  }

  interact(): void {
    // nothing to do
  }

  isEnabled(
    interactivityData: IInteractivityData,
    particle?: InteractivityRuntimeParticle,
  ): boolean {
    const container = this.container,
      mouse = interactivityData.mouse,
      events = (
        particle?.interactivity ?? container.actualOptions.interactivity
      )?.events;

    return (
      !!events?.onHover.enable &&
      !!mouse.position &&
      isInArray(slowMode, events.onHover.mode)
    );
  }

  loadModeOptions(
    options: Modes & SlowMode,
    ...sources: RecursivePartial<(IModes & ISlowMode) | undefined>[]
  ): void {
    loadOptionProperty(options, "slow", Slow, ...sources);
  }

  override reset(
    interactivityData: IInteractivityData,
    particle: InteractivityRuntimeParticle,
  ): void {
    const mod = this.#modifiers.get(particle);

    if (mod) {
      mod.enabled = false;
    }

    const container = this.container,
      options = container.actualOptions,
      mousePos = interactivityData.mouse.position,
      radius = container.retina.slowModeRadius,
      slowOptions = options.interactivity?.modes.slow;

    if (!slowOptions || !radius || radius < minRadius || !mousePos) {
      return;
    }

    const particlePos = particle.getPosition(),
      dist = getDistance(mousePos, particlePos),
      proximityFactor = dist / radius,
      slowFactor = slowOptions.factor;

    if (dist > radius) {
      return;
    }

    const activeMod = this.getOrCreateModifier(particle);

    activeMod.enabled = true;
    activeMod.speedFactor = proximityFactor / slowFactor;
  }
}
