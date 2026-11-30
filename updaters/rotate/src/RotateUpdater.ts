import {
  AnimationStatus,
  DestroyType,
  type IDelta,
  type RecursivePartial,
  RotateDirection,
  degToRad,
  double,
  doublePI,
  getRangeValue,
  identity,
  loadOptionProperty,
  minIndex,
} from "@tsparticles/core";
import type {
  IRotateParticlesOptions,
  RotateContainer,
  RotateParticle,
  RotateParticlesOptions,
} from "./Types.js";
import { Rotate } from "./Options/Classes/Rotate.js";
import { updateAnimation } from "@tsparticles/animation-utils";

const doublePIDeg = 360;

/** Rotate updater plugin */
export class RotateUpdater {
  /** The particles container */
  readonly #container;

  /**
   * RotateUpdater constructor
   * @param container - The container to handle
   */
  constructor(container: RotateContainer) {
    this.#container = container;
  }

  /**
   * Initializes the particle rotation
   * @param particle - The particle to process
   */
  init(particle: RotateParticle): void {
    const rotateOptions = particle.options.rotate;

    if (!rotateOptions) {
      return;
    }

    particle.rotate = {
      enable: rotateOptions.animation.enable,
      value: degToRad(
        getRangeValue(
          rotateOptions.value,
          this.#container.engine.getRandomFn(),
        ),
      ),
      min: 0,
      max: doublePI,
    };

    particle.pathRotation = rotateOptions.path;

    let rotateDirection = rotateOptions.direction;

    if (rotateDirection === RotateDirection.random) {
      const index = Math.floor(this.#container.engine.getRandom() * double);

      rotateDirection =
        index > minIndex
          ? RotateDirection.counterClockwise
          : RotateDirection.clockwise;
    }

    switch (rotateDirection) {
      case RotateDirection.counterClockwise:
      case "counterClockwise":
        particle.rotate.status = AnimationStatus.decreasing;
        break;
      case RotateDirection.clockwise:
        particle.rotate.status = AnimationStatus.increasing;
        break;
      default:
        // no-op
        break;
    }

    const rotateAnimation = rotateOptions.animation;

    if (rotateAnimation.enable) {
      particle.rotate.decay =
        identity -
        getRangeValue(
          rotateAnimation.decay,
          this.#container.engine.getRandomFn(),
        );
      particle.rotate.velocity =
        (getRangeValue(
          rotateAnimation.speed,
          this.#container.engine.getRandomFn(),
        ) /
          doublePIDeg) *
        this.#container.retina.reduceFactor;

      if (!rotateAnimation.sync) {
        particle.rotate.velocity *= this.#container.engine.getRandom();
      }
    }

    particle.rotation = particle.rotate.value;
  }

  /**
   * Checks if rotation is enabled
   * @param particle - The particle to process
   * @returns The boolean value
   */
  isEnabled(particle: RotateParticle): boolean {
    const rotate = particle.options.rotate;

    if (!rotate) {
      return false;
    }

    return (
      !particle.destroyed &&
      !particle.spawning &&
      (!!rotate.value || rotate.animation.enable || rotate.path)
    );
  }

  /**
   * Loads the rotate options
   * @param options - The options to handle
   * @param sources - The sources
   */
  loadOptions(
    options: RotateParticlesOptions,
    ...sources: (RecursivePartial<IRotateParticlesOptions> | undefined)[]
  ): void {
    loadOptionProperty(options, "rotate", Rotate, ...sources);
  }

  /**
   * Updates the particle rotation
   * @param particle - The particle to process
   * @param delta - The delta time
   */
  update(particle: RotateParticle, delta: IDelta): void {
    if (!this.isEnabled(particle)) {
      return;
    }

    particle.isRotating = !!particle.rotate;

    if (!particle.rotate) {
      return;
    }

    updateAnimation(particle, particle.rotate, false, DestroyType.none, delta);

    particle.rotation = particle.rotate.value;
  }
}
