import { FractalNoise } from "@tsparticles/fractal-noise";
import type { INoiseFieldContainer } from "@tsparticles/noise-field";
import { NoiseFieldGenerator } from "@tsparticles/noise-field";

/** Fractal noise path generator for particle motion */
export class FractalNoiseGenerator extends NoiseFieldGenerator {
  constructor(container: INoiseFieldContainer) {
    const fractalNoise = new FractalNoise();

    super(container, {
      noise4d: (x, y, z, w) => fractalNoise.noise4d(x, y, z, w),
      seed: (seed) => {
        fractalNoise.seed(seed);
      },
    });
  }
}
