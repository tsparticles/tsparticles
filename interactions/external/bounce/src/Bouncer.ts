import type { BounceContainer, BounceMode, IBounceMode } from "./Types.js";
import {
  ExternalInteractorBase,
  type IInteractivityData,
  type IModes,
  type InteractivityRuntimeParticle,
  type Modes,
  isDivModeEnabled,
  mouseMoveEvent,
} from "@tsparticles/plugin-interactivity";
import {
  type RecursivePartial,
  isInArray,
  loadOptionProperty,
} from "@tsparticles/core";
import { divBounce, mouseBounce } from "./Utils.js";
import { Bounce } from "./Options/Classes/Bounce.js";

const bounceMode = "bounce";

/** Particle bounce manager */
export class Bouncer extends ExternalInteractorBase<BounceContainer> {
  #maxDistance;

  constructor(container: BounceContainer) {
    super(container);

    this.#maxDistance = 0;
  }

  get maxDistance(): number {
    return this.#maxDistance;
  }

  init(): void {
    const container = this.container,
      bounce = container.actualOptions.interactivity?.modes.bounce;

    if (!bounce) {
      return;
    }

    this.#maxDistance = bounce.distance;

    container.retina.bounceModeDistance =
      bounce.distance * container.retina.pixelRatio;
  }

  interact(interactivityData: IInteractivityData): void {
    const container = this.container,
      options = container.actualOptions,
      events = options.interactivity?.events,
      mouseMoveStatus = interactivityData.status === mouseMoveEvent;

    if (!events) {
      return;
    }

    const hoverEnabled = events.onHover.enable,
      hoverMode = events.onHover.mode,
      divs = events.onDiv;

    if (mouseMoveStatus && hoverEnabled && isInArray(bounceMode, hoverMode)) {
      mouseBounce(this.container, interactivityData, (p) =>
        this.isEnabled(interactivityData, p),
      );
    } else {
      divBounce(this.container, divs, bounceMode, (p) =>
        this.isEnabled(interactivityData, p),
      );
    }
  }

  isEnabled(
    interactivityData: IInteractivityData,
    particle?: InteractivityRuntimeParticle,
  ): boolean {
    const container = this.container,
      options = container.actualOptions,
      mouse = interactivityData.mouse,
      events = (particle?.interactivity ?? options.interactivity)?.events;

    if (!events) {
      return false;
    }

    const divs = events.onDiv;

    return (
      (!!mouse.position &&
        events.onHover.enable &&
        isInArray(bounceMode, events.onHover.mode)) ||
      isDivModeEnabled(bounceMode, divs)
    );
  }

  loadModeOptions(
    options: Modes & BounceMode,
    ...sources: RecursivePartial<(IModes & IBounceMode) | undefined>[]
  ): void {
    loadOptionProperty(options, "bounce", Bounce, ...sources);
  }
}
