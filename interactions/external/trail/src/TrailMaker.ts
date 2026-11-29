import {
  ExternalInteractorBase,
  type IInteractivityData,
  type IInteractivityParticlesOptions,
  type IModes,
  type InteractivityParticle,
  type Modes,
} from "@tsparticles/plugin-interactivity";
import {
  type IColorProvider,
  type ICoordinates,
  type IDelta,
  type IRangeColor,
  type RangeValue,
  type RecursivePartial,
  deepExtend,
  getRangeMax,
  getRangeMin,
  hMax,
  identity,
  isInArray,
  itemFromSingleOrMultiple,
  loadOptionProperty,
  millisecondsToSeconds,
  rangeColorToOklch,
} from "@tsparticles/core";
import type { ITrailMode, TrailContainer, TrailMode } from "./Types.js";
import type { ITrailColorComponent } from "./Options/Interfaces/ITrailColorComponent.js";
import { Trail } from "./Options/Classes/Trail.js";

const trailMode = "trail",
  defaultMin = 0,
  defaultWeight = 0,
  trailChromaMax = 0.4;

/** Trail mode interactor */
export class TrailMaker extends ExternalInteractorBase<TrailContainer> {
  readonly maxDistance = 0;

  readonly #colorProvider: IColorProvider;
  #delay: number;
  #lastPosition?: ICoordinates;

  constructor(colorProvider: IColorProvider, container: TrailContainer) {
    super(container);
    this.#colorProvider = colorProvider;
    this.#delay = 0;
  }

  init(): void {
    // do nothing
  }

  interact(interactivityData: IInteractivityData, delta: IDelta): void {
    const container = this.container;

    if (!container.retina.reduceFactor) {
      return;
    }

    const options = container.actualOptions,
      trailOptions = options.interactivity?.modes.trail;

    if (!trailOptions) {
      return;
    }

    const optDelay =
      (trailOptions.delay * millisecondsToSeconds) /
      this.container.retina.reduceFactor;

    if (this.#delay < optDelay) {
      this.#delay += delta.value;
    }

    if (this.#delay < optDelay) {
      return;
    }

    const mousePos = interactivityData.mouse.position,
      canEmit = !(
        trailOptions.pauseOnStop &&
        (mousePos === this.#lastPosition ||
          (mousePos?.x === this.#lastPosition?.x &&
            mousePos?.y === this.#lastPosition?.y))
      );

    if (mousePos) {
      this.#lastPosition = { ...mousePos };
    } else {
      this.#lastPosition = undefined;
    }

    if (canEmit && mousePos) {
      let particleOptions = trailOptions.particles;
      const colorCoords = trailOptions.colorCoords;

      if (colorCoords) {
        const { width, height } = container.canvas.size,
          norm = {
            x: mousePos.x / width,
            y: mousePos.y / height,
          },
          hasWeights = (comp?: ITrailColorComponent): boolean => {
            return !!(comp?.weights?.x ?? comp?.weights?.y);
          },
          calculateValue = (
            comp: ITrailColorComponent | undefined,
            originalValue: RangeValue | undefined,
            defaultMax: number,
          ): number | undefined => {
            if (!hasWeights(comp)) {
              return undefined;
            }

            const w = comp?.weights,
              factor =
                norm.x * (w?.x ?? defaultWeight) +
                norm.y * (w?.y ?? defaultWeight),
              rangeSource = comp?.value ?? originalValue,
              min = getRangeMin(rangeSource ?? defaultMin),
              max = getRangeMax(rangeSource ?? defaultMax),
              result = min + factor * (max - min);

            return Math.min(max, Math.max(min, result));
          },
          trailPaintOptions = trailOptions.particles?.paint
            ? itemFromSingleOrMultiple(
                trailOptions.particles.paint,
                undefined,
                undefined,
                this.container.engine.getRandomFn(),
              )
            : undefined,
          fillData = trailPaintOptions?.fill,
          // Resolve the trail color once into the canonical OKLCH model.
          baseOklch = fillData
            ? rangeColorToOklch(
                this.#colorProvider,
                fillData.color as IRangeColor | undefined,
              )
            : undefined,
          h = calculateValue(colorCoords.h, baseOklch?.h, hMax),
          c = calculateValue(colorCoords.c, baseOklch?.c, trailChromaMax),
          l = calculateValue(colorCoords.l, baseOklch?.l, identity);

        if (h !== undefined || c !== undefined || l !== undefined) {
          particleOptions = deepExtend({}, trailOptions.particles, {
            paint: {
              fill: {
                color: {
                  value: {
                    oklch: {
                      h: h ?? baseOklch?.h,
                      c: c ?? baseOklch?.c,
                      l: l ?? baseOklch?.l,
                    },
                  },
                },
              },
            },
          }) as RecursivePartial<IInteractivityParticlesOptions>;
        }
      }

      container.particles.push(
        trailOptions.quantity,
        mousePos,
        particleOptions,
      );
    }

    this.#delay -= optDelay;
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
      ((mouse.clicking &&
        mouse.inside &&
        !!mouse.position &&
        isInArray(trailMode, events.onClick.mode)) ||
        (mouse.inside &&
          !!mouse.position &&
          isInArray(trailMode, events.onHover.mode)))
    );
  }

  loadModeOptions(
    options: Modes & TrailMode,
    ...sources: RecursivePartial<(IModes & ITrailMode) | undefined>[]
  ): void {
    loadOptionProperty(options, "trail", Trail, ...sources);
  }
}
