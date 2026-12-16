import type { MoveParticle } from "@tsparticles/plugin-move";

export type LevyPathParticle = MoveParticle & {
  levy?: {
    angle: number;
    baseSpeed: number;
  };
};
