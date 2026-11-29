import {
  type ICoordinates,
  type IEffectDrawer,
  type IShapeDrawData,
  type IShapeValues,
  type RangeValue,
  type RecursivePartial,
  deepExtend,
  getRangeValue,
  millisecondsToSeconds,
} from "@tsparticles/core";

type IParticlesOptions = Record<string, unknown>;

const minSpawnRate = 0,
  defaultSpawnRate = 1,
  defaultSpawnQuantity = 1;

/** Particles spawn rate data */
export interface IParticlesRateData {
  /** Delay between spawns */
  delay: RangeValue;
  /** Number of particles per spawn */
  quantity: RangeValue;
}

/** Particles spawn data */
export interface ISpawnParticlesData {
  /** Particles options to spawn */
  particles?: RecursivePartial<IParticlesOptions>;
  /** Spawn rate configuration */
  rate?: IParticlesRateData;
}

/**
 * Particles effect shape data
 */
export interface IParticlesData extends IShapeValues {
  /** Spawn configuration */
  spawn?: ISpawnParticlesData;
}

/**
 * Particles effect particle extension type
 */
export interface ParticlesParticle {
  /** Effect data */
  effectData?: IParticlesData;
  /** Particles data for spawning */
  particlesData?: IParticlesData;
  /** Next spawn time */
  particlesNextSpawn?: number;
  /** Number of particles to spawn each time */
  particlesSpawnQuantity?: number;
  /** Spawn rate in ms */
  particlesSpawnRate?: number;
  getPosition(): ICoordinates;
}

export interface ParticlesContainer {
  engine: {
    getRandomFn(): () => number;
  };
  particles: {
    addParticle(
      position: ICoordinates,
      options: RecursivePartial<IParticlesOptions>,
    ): void;
  };
}

/** Particles spawning effect drawer plugin */
export class ParticlesDrawer implements IEffectDrawer<ParticlesParticle> {
  /** The particles container */
  readonly #container;

  /**
   * ParticlesDrawer constructor
   * @param container - The container to handle
   */
  constructor(container: ParticlesContainer) {
    this.#container = container;
  }

  /**
   * Spawns new particles after rendering
   * @param data - The data to handle
   */
  drawAfter(data: IShapeDrawData<ParticlesParticle>): void {
    const { particle } = data,
      container = this.#container;

    if (!particle.particlesNextSpawn) {
      return;
    }

    const currentTime = performance.now();

    if (currentTime < particle.particlesNextSpawn) {
      return;
    }

    particle.particlesNextSpawn =
      currentTime +
      (particle.particlesSpawnRate ?? defaultSpawnRate * millisecondsToSeconds);

    const quantity = particle.particlesSpawnQuantity ?? defaultSpawnQuantity,
      pOptions = deepExtend(
        {},
        particle.particlesData?.spawn?.particles,
      ) as RecursivePartial<IParticlesOptions>,
      pos = { ...particle.getPosition() };

    for (let i = 0; i < quantity; i++) {
      container.particles.addParticle(pos, pOptions);
    }
  }

  /** Clears spawner-specific state before a particle enters the pool. */
  particleDestroy(particle: ParticlesParticle): void {
    delete particle.particlesData;
    delete particle.particlesNextSpawn;
    delete particle.particlesSpawnQuantity;
    delete particle.particlesSpawnRate;
  }

  /**
   * Initializes the particle spawner properties
   * @param _container - The container to handle
   * @param particle - The particle to process
   */
  particleInit(_container: unknown, particle: ParticlesParticle): void {
    const effectData = particle.effectData,
      spawnRate = getRangeValue(
        effectData?.spawn?.rate?.delay ?? defaultSpawnRate,
        this.#container.engine.getRandomFn(),
      );

    particle.particlesSpawnQuantity = getRangeValue(
      effectData?.spawn?.rate?.quantity ?? defaultSpawnQuantity,
      this.#container.engine.getRandomFn(),
    );
    particle.particlesSpawnRate =
      (spawnRate > minSpawnRate ? spawnRate : defaultSpawnRate) *
      millisecondsToSeconds;
    particle.particlesNextSpawn =
      performance.now() + particle.particlesSpawnRate;
    particle.particlesData = effectData;
  }
}
