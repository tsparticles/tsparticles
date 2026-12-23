import type { MoveParticle } from "@tsparticles/plugin-move";

export type BranchesPathParticle = MoveParticle & {
  branching?: {
    angle: number;
    baseSpeed: number;
    remaining: number;
    speed: number;
  };
};
