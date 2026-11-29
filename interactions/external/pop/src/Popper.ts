import {
  ExternalInteractorBase,
  type IInteractivityData,
  type InteractivityRuntimeContainer,
  type InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import { isInArray } from "@tsparticles/core";

const popMode = "pop";

/**
 * Particle attract manager
 */
export class Popper extends ExternalInteractorBase<
  InteractivityRuntimeContainer,
  InteractivityRuntimeParticle
> {
  handleClickMode: (
    mode: string,
    interactivityData: IInteractivityData,
  ) => void;

  readonly maxDistance = 0;

  constructor(container: InteractivityRuntimeContainer) {
    super(container);

    this.handleClickMode = (mode, interactivityData): void => {
      const container = this.container;

      if (mode !== popMode) {
        return;
      }

      const clickPos = interactivityData.mouse.clickPosition;

      if (!clickPos) {
        return;
      }

      const poppedParticles = container.particles.grid.queryCircle(
        clickPos,
        container.retina.pixelRatio,
      );

      if (!poppedParticles.length) {
        return;
      }

      for (const particle of poppedParticles) {
        particle.destroy();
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
    interactivityData: IInteractivityData,
    particle?: InteractivityRuntimeParticle,
  ): boolean {
    const container = this.container,
      options = container.actualOptions,
      mouse = interactivityData.mouse,
      events = (particle?.interactivity ?? options.interactivity)?.events;

    return (
      !!events &&
      mouse.clicking &&
      mouse.inside &&
      !!mouse.position &&
      isInArray(popMode, events.onClick.mode)
    );
  }
}
