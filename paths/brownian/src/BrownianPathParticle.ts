import type { MoveParticle } from "@tsparticles/plugin-move";

export type BrownianPathParticle = MoveParticle & {
  brownian?: {
    angle: number;
    speed: number;
  };
};
