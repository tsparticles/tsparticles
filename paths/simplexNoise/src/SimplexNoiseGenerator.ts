import type { INoiseFieldContainer } from "@tsparticles/noise-field";
import { NoiseFieldGenerator } from "@tsparticles/noise-field";
import { SimplexNoise } from "@tsparticles/simplex-noise";

/** Simplex noise path generator for particle motion */
export class SimplexNoiseGenerator extends NoiseFieldGenerator {
  constructor(container: INoiseFieldContainer) {
    const simplex = new SimplexNoise();

    super(container, {
      noise4d: (x, y, z, w) => simplex.noise4d.noise(x, y, z, w),
      seed: (seed) => {
        simplex.noise4d.seed(seed);
      },
    });
  }
}
