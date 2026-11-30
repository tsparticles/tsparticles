import {
  ExternalInteractorBase,
  type IInteractivityData,
  type IInteractivityParticlesOptions,
  type IModes,
  type InteractivityParticle,
  type Modes,
} from "@tsparticles/plugin-interactivity";
import type { IPushMode, PushContainer, PushMode } from "./Types.js";
import {
  type RecursivePartial,
  deepExtend,
  getRangeValue,
  isInArray,
  itemFromArray,
  itemFromSingleOrMultiple,
  loadOptionProperty,
} from "@tsparticles/core";
import { Push } from "./Options/Classes/Push.js";

const pushMode = "push",
  minQuantity = 0;

/**
 * Particle attract manager
 */
export class Pusher extends ExternalInteractorBase<PushContainer> {
  handleClickMode: (
    mode: string,
    interactivityData: IInteractivityData,
  ) => void;

  readonly maxDistance = 0;

  constructor(container: PushContainer) {
    super(container);

    this.handleClickMode = (mode, interactivityData): void => {
      if (mode !== pushMode) {
        return;
      }

      const container = this.container,
        options = container.actualOptions,
        pushOptions = options.interactivity?.modes.push;

      if (!pushOptions) {
        return;
      }

      const quantity = getRangeValue(
        pushOptions.quantity,
        container.engine.getRandomFn(),
      );

      if (quantity <= minQuantity) {
        return;
      }

      const group = itemFromArray(
          [undefined, ...pushOptions.groups],
          undefined,
          true,
          container.engine.getRandomFn(),
        ),
        groupOptions =
          group !== undefined
            ? container.actualOptions.particles.groups[group]
            : undefined,
        particlesOptions = itemFromSingleOrMultiple(
          pushOptions.particles,
          undefined,
          undefined,
          container.engine.getRandomFn(),
        ),
        overrideOptions = deepExtend(
          groupOptions,
          particlesOptions,
        ) as RecursivePartial<IInteractivityParticlesOptions>;

      container.particles.push(
        quantity,
        interactivityData.mouse.position,
        overrideOptions,
        group,
      );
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
    particle?: InteractivityParticle,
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
      isInArray(pushMode, events.onClick.mode)
    );
  }

  loadModeOptions(
    options: Modes & PushMode,
    ...sources: RecursivePartial<(IModes & IPushMode) | undefined>[]
  ): void {
    loadOptionProperty(options, "push", Push, ...sources);
  }
}
