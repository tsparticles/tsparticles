import type { INoiseFieldContainer } from "@tsparticles/noise-field";
import { NoiseFieldGenerator } from "@tsparticles/noise-field";
import { PerlinNoise } from "@tsparticles/perlin-noise";

/** Perlin noise path generator for particle motion */
export class PerlinNoiseGenerator extends NoiseFieldGenerator {
  constructor(container: INoiseFieldContainer) {
    const perlinNoise = new PerlinNoise();

    super(container, {
      noise4d: (x, y, z, w) => perlinNoise.noise4d(x, y, z, w),
      seed: (seed) => {
        perlinNoise.seed(seed);
      },
    });
  }
}
