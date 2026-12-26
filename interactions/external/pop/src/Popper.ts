import {
  ExternalInteractorBase,
  type IInteractivityData,
  type InteractivityRuntimeContainer,
  type InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import { isInArray } from "@tsparticles/core";

const popMode = "pop",
  popSearchRadius = 100;

/**
 * Particle attract manager
 */
export class Popper extends ExternalInteractorBase<InteractivityRuntimeContainer, InteractivityRuntimeParticle> {
  handleClickMode: (mode: string, interactivityData: IInteractivityData) => void;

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

      const pixelRatio = container.retina.pixelRatio,
        poppedParticles = container.particles.grid.queryCircle(clickPos, popSearchRadius * pixelRatio);

      if (!poppedParticles.length) {
        return;
      }

      for (const particle of poppedParticles) {
        const dx = particle.position.x - clickPos.x,
          dy = particle.position.y - clickPos.y,
          radius = particle.getRadius();

        if (dx * dx + dy * dy <= radius * radius) {
          particle.destroy();
        }
      }
    };
  }

  init(): void {
    // do nothing
  }

  interact(): void {
    // do nothing
  }

  isEnabled(interactivityData: IInteractivityData, particle?: InteractivityRuntimeParticle): boolean {
    const container = this.container,
      options = container.actualOptions,
      mouse = interactivityData.mouse,
      events = (particle?.interactivity ?? options.interactivity)?.events;

    return !!events && mouse.clicking && mouse.inside && !!mouse.position && isInArray(popMode, events.onClick.mode);
  }
}
