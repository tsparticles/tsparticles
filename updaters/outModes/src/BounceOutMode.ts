import type {
  IContainer,
  IContainerPlugin,
  IParticle,
  OutModeDirection,
} from "./Types.js";
import { bounce, calculateBounds } from "./Utils.js";
import type { IDelta } from "@tsparticles/core";
import type { IOutModeManager } from "./IOutModeManager.js";
import { OutMode } from "./Types.js";

/** Bounce out mode manager */
export class BounceOutMode implements IOutModeManager {
  /** Supported out modes */
  modes: (OutMode | keyof typeof OutMode)[];

  /** Particle bounce plugins */
  readonly #container: IContainer;
  readonly #particleBouncePlugins: IContainerPlugin[];

  /**
   * BounceOutMode constructor
   * @param container - The container to handle
   */
  constructor(container: IContainer) {
    this.#container = container;
    this.modes = [OutMode.bounce, OutMode.split];
    this.#particleBouncePlugins = container.plugins.filter(
      (p) => !!p.particleBounce,
    );
  }

  /**
   * Updates the particle bouncing off the canvas edges
   * @param particle - The particle to process
   * @param direction - The direction
   * @param delta - The delta time
   * @param outMode - The out mode
   */
  update(
    particle: IParticle,
    direction: OutModeDirection,
    delta: IDelta,
    outMode: OutMode | keyof typeof OutMode,
  ): void {
    if (!this.modes.includes(outMode)) {
      return;
    }

    for (const plugin of this.#particleBouncePlugins) {
      if (plugin.particleBounce?.(particle, delta, direction)) {
        return;
      }
    }

    const pos = particle.getPosition(),
      offset = particle.offset,
      size = particle.getRadius(),
      bounds = calculateBounds(pos, size),
      canvasSize = this.#container.canvas.size,
      outOfCanvas = !particle.isInsideCanvasForOutMode(outMode, direction);

    bounce({
      particle,
      outMode,
      direction,
      bounds,
      canvasSize,
      offset,
      outOfCanvas,
      size,
    });
  }
}
