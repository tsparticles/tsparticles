import {
  AnimationStatus,
  type IColorProvider,
  type IDelta,
  type IParticleColorStyle,
  type RecursivePartial,
  RotateDirection,
  StartValueType,
  doublePI,
  executeOnSingleOrMultiple,
  getOklchAnimationFromOklch,
  getRangeMax,
  getRangeMin,
  getRangeValue,
  getStyleFromOklch,
  half,
  itemFromSingleOrMultiple,
  millisecondsToSeconds,
  minRadius,
  originPoint,
  percentDenominator,
  rangeColorToOklch,
} from "@tsparticles/core";
import type {
  GradientContainer,
  GradientParticle,
  GradientParticlesOptions,
  IGradientParticlesOptions,
  IGradientUpdater,
} from "./Types.js";
import { AnimatableGradient } from "./Options/Classes/AnimatableGradient.js";
import { GradientType } from "./Enums/GradientType.js";
import { updateGradient } from "./Utils.js";

/** Gradient updater plugin */
export class GradientUpdater implements IGradientUpdater {
  /** The particles container */
  /** The plugin manager */
  readonly #colorProvider;
  /** The particles container */
  readonly #container;

  /**
   * GradientUpdater constructor
   * @param colorProvider - Engine color resolution capabilities
   * @param container - The container to handle
   */
  constructor(colorProvider: IColorProvider, container: GradientContainer) {
    this.#colorProvider = colorProvider;
    this.#container = container;
  }

  /**
   * Gets the color styles for the gradient
   * @param particle - The particle to process
   * @param context - The rendering context
   * @param radius - The radius
   * @param opacity - The opacity value
   * @returns The color styles for the gradient
   */
  getColorStyles(
    particle: GradientParticle,
    context: OffscreenCanvasRenderingContext2D,
    radius: number,
    opacity: number,
  ): IParticleColorStyle {
    const gradient = particle.gradient;

    if (!gradient) {
      return {};
    }

    const container = this.#container,
      gradientAngle = gradient.angle.value,
      fillGradient =
        gradient.type === GradientType.radial
          ? context.createRadialGradient(
              originPoint.x,
              originPoint.y,
              minRadius,
              originPoint.x,
              originPoint.y,
              radius,
            )
          : context.createLinearGradient(
              Math.cos(gradientAngle) * -radius,
              Math.sin(gradientAngle) * -radius,
              Math.cos(gradientAngle) * radius,
              Math.sin(gradientAngle) * radius,
            );

    for (const { stop, value, opacity: cOpacity } of gradient.colors) {
      const oklch = {
        c: value.c.value,
        h: value.h.value,
        l: value.l.value,
      };

      fillGradient.addColorStop(
        stop,
        getStyleFromOklch(
          oklch,
          container.hdr,
          cOpacity?.value ?? opacity,
          container.peakNits,
          container.hdrMode,
          container.outputColorSpace,
        ),
      );
    }

    return { fill: fillGradient };
  }

  /**
   * Initializes the particle gradient
   * @param particle - The particle to process
   */
  init(particle: GradientParticle): void {
    particle.gradient = undefined;

    const gradient = itemFromSingleOrMultiple(
      particle.options.gradient,
      undefined,
      undefined,
      this.#container.engine.getRandomFn(),
    );

    if (!gradient) {
      return;
    }

    const container = this.#container,
      { angle } = gradient,
      speedFactor = 360,
      delayOffset = 1;

    particle.gradient = {
      angle: {
        value: getRangeValue(angle.value, this.#container.engine.getRandomFn()),
        enable: angle.animation.enable,
        velocity:
          (getRangeValue(
            angle.animation.speed,
            this.#container.engine.getRandomFn(),
          ) /
            speedFactor) *
          container.retina.reduceFactor,
        decay:
          delayOffset -
          getRangeValue(
            angle.animation.decay,
            this.#container.engine.getRandomFn(),
          ),
        delayTime:
          getRangeValue(
            angle.animation.delay,
            this.#container.engine.getRandomFn(),
          ) * millisecondsToSeconds,
        max: doublePI,
        min: 0,
        time: 0,
      },
      type: gradient.type,
      colors: [],
    };

    let rotateDirection = gradient.angle.direction;

    if (rotateDirection === RotateDirection.random) {
      rotateDirection =
        this.#container.engine.getRandom() > half
          ? RotateDirection.counterClockwise
          : RotateDirection.clockwise;
    }

    switch (rotateDirection) {
      case RotateDirection.counterClockwise:
      case "counterClockwise":
        particle.gradient.angle.status = AnimationStatus.decreasing;
        break;
      case RotateDirection.clockwise:
        particle.gradient.angle.status = AnimationStatus.increasing;
        break;
      default:
        // no-op
        break;
    }

    const reduceDuplicates = particle.options.reduceDuplicates;

    for (const grColor of gradient.colors) {
      const grOklchColor = rangeColorToOklch(
        this.#colorProvider,
        grColor.value,
        particle.id,
        reduceDuplicates,
      );

      if (!grOklchColor) {
        continue;
      }

      const grOklchAnimation = getOklchAnimationFromOklch(
          grOklchColor,
          grColor.value.animation,
          container.retina.reduceFactor,
          this.#container.engine.getRandomFn(),
        ),
        addColor = {
          stop: grColor.stop,
          value: grOklchAnimation,
          opacity: grColor.opacity
            ? {
                enable: grColor.opacity.animation.enable,
                max: getRangeMax(grColor.opacity.value),
                min: getRangeMin(grColor.opacity.value),
                status: AnimationStatus.increasing,
                value: getRangeValue(
                  grColor.opacity.value,
                  this.#container.engine.getRandomFn(),
                ),
                velocity:
                  (getRangeValue(
                    grColor.opacity.animation.speed,
                    this.#container.engine.getRandomFn(),
                  ) /
                    percentDenominator) *
                  container.retina.reduceFactor,
                decay:
                  delayOffset -
                  getRangeValue(
                    grColor.opacity.animation.decay,
                    this.#container.engine.getRandomFn(),
                  ),
                delayTime:
                  getRangeValue(
                    grColor.opacity.animation.delay,
                    this.#container.engine.getRandomFn(),
                  ) * millisecondsToSeconds,
                time: 0,
              }
            : undefined,
        },
        { opacity: addOpacity } = addColor;

      if (grColor.opacity && addOpacity) {
        const opacityRange = grColor.opacity.value;

        addOpacity.min = getRangeMin(opacityRange);
        addOpacity.max = getRangeMax(opacityRange);

        const opacityAnimation = grColor.opacity.animation;

        switch (opacityAnimation.startValue) {
          case StartValueType.min:
            addOpacity.value = addOpacity.min;
            addOpacity.status = AnimationStatus.increasing;

            break;

          case StartValueType.max:
            addOpacity.value = addOpacity.max;
            addOpacity.status = AnimationStatus.decreasing;

            break;

          case StartValueType.random:
          default:
            addOpacity.value = getRangeValue(
              { min: addOpacity.min, max: addOpacity.max },
              this.#container.engine.getRandomFn(),
            );
            addOpacity.status =
              this.#container.engine.getRandom() >= half
                ? AnimationStatus.increasing
                : AnimationStatus.decreasing;

            break;
        }
      }

      particle.gradient.colors.push(addColor);
    }
  }

  /**
   * Checks if gradient animation is enabled
   * @param particle - The particle to process
   * @returns The boolean value
   */
  isEnabled(particle: GradientParticle): boolean {
    return (
      !particle.destroyed &&
      !particle.spawning &&
      (!!particle.gradient?.angle.enable ||
        (particle.gradient?.colors.some(
          (c) => c.value.h.enable || c.value.c.enable || c.value.l.enable,
        ) ??
          false))
    );
  }

  /**
   * Loads the gradient options
   * @param options - The options to handle
   * @param sources - The sources
   */
  loadOptions(
    options: GradientParticlesOptions,
    ...sources: (RecursivePartial<IGradientParticlesOptions> | undefined)[]
  ): void {
    for (const source of sources) {
      if (!source?.gradient) {
        continue;
      }

      const gradientToLoad = source.gradient;

      options.gradient = executeOnSingleOrMultiple(
        gradientToLoad,
        (gradient) => {
          const tmp = new AnimatableGradient();

          tmp.load(gradient);

          return tmp;
        },
      );
    }
  }

  /**
   * Updates particle gradient animation
   * @param particle - The particle to process
   * @param delta - The delta time
   */
  update(particle: GradientParticle, delta: IDelta): void {
    updateGradient(particle, delta, this.#container.hdr);
  }
}
