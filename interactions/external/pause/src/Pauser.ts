import {
  ExternalInteractorBase,
  type IInteractivityData,
  type InteractivityRuntimeContainer,
  type InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import { isInArray } from "@tsparticles/core";

const pauseMode = "pause";

/**
 * Particle attract manager
 */
export class Pauser extends ExternalInteractorBase<InteractivityRuntimeContainer> {
  handleClickMode: (
    mode: string,
    interactivityData: IInteractivityData,
  ) => void;

  readonly maxDistance = 0;

  constructor(container: InteractivityRuntimeContainer) {
    super(container);

    this.handleClickMode = (mode): void => {
      if (mode !== pauseMode) {
        return;
      }

      const container = this.container;

      if (container.animationStatus) {
        container.pause();
      } else {
        container.play();
      }
    };
  }

  init(): void {
    // do nothing
  }

  interact(): void {
    // do nothing
  }

  isEnabled(
    _interactivityData: IInteractivityData,
    particle?: InteractivityRuntimeParticle,
  ): boolean {
    const container = this.container,
      options = container.actualOptions,
      events = (particle?.interactivity ?? options.interactivity)?.events;

    return !!events && isInArray(pauseMode, events.onClick.mode);
  }
}
