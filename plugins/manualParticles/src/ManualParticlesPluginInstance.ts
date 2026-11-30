import type { ManualParticlesContainer } from "./types.js";
import { getPosition } from "@tsparticles/core";

const noParticles = 0;

export class ManualParticlesPluginInstance {
  /** The manual particles container */
  readonly #container;

  /**
   * Creates a new ManualParticlesPluginInstance
   * @param container - the manual particles container
   */
  constructor(container: ManualParticlesContainer) {
    this.#container = container;
  }

  particlesDensityCount(): number {
    return this.#container.actualOptions.manualParticles?.length ?? noParticles;
  }

  particlesInitialization(): boolean {
    const container = this.#container,
      options = container.actualOptions;

    options.manualParticles?.forEach((p) =>
      container.particles.addParticle(
        p.position ? getPosition(p.position, container.canvas.size) : undefined,
        p.options,
      ),
    );

    return false;
  }
}
