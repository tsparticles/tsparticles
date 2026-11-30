import type {
  InfectableContainer,
  InfectableParticle,
  InfectionContainerPlugin,
} from "./Types.js";
import type { IOptionsColor } from "@tsparticles/core";
import { Infecter } from "./Infecter.js";

const minStage = 0;

export class InfectionPluginInstance implements InfectionContainerPlugin {
  /** The particles container */
  readonly #container;

  /**
   * Creates a new InfectionPluginInstance
   * @param container - the infectable container
   */
  constructor(container: InfectableContainer) {
    this.#container = container;
    this.#container.infecter = new Infecter(this.#container);
  }

  particleCreated(particle: InfectableParticle): void {
    particle.infection = undefined;
  }

  particleFillColor(
    particle: InfectableParticle,
  ): string | IOptionsColor | undefined {
    const options = this.#container.actualOptions;

    if (!particle.infection || !options.infection) {
      return;
    }

    const infectionStage = particle.infection.stage,
      infection = options.infection,
      infectionStages = infection.stages;

    return infectionStage === undefined
      ? undefined
      : infectionStages[infectionStage]?.color;
  }

  particlesSetup(): void {
    const options = this.#container.actualOptions;

    if (!options.infection) {
      return;
    }

    for (let i = 0; i < options.infection.infections; i++) {
      const notInfected = this.#container.particles.filter((p) => {
          const infP = p;

          infP.infection ??= {};

          return infP.infection.stage === undefined;
        }),
        infected = randomParticle(
          notInfected,
          this.#container.engine.getRandomFn(),
        );

      if (!infected) {
        continue;
      }

      this.#container.infecter?.startInfection(infected, minStage);
    }
  }

  particleStrokeColor(
    particle: InfectableParticle,
  ): string | IOptionsColor | undefined {
    return this.particleFillColor(particle);
  }
}

function randomParticle(
  particles: InfectableParticle[],
  random: () => number,
): InfectableParticle | undefined {
  if (particles.length === 0) {
    return;
  }

  const value = random(),
    normalizedValue = Number.isFinite(value)
      ? Math.min(Math.max(value, 0), 1 - Number.EPSILON)
      : 0;

  return particles[Math.floor(normalizedValue * particles.length)];
}
