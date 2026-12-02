import type { MoveParticle } from "@tsparticles/plugin-move";

export type PolygonPathParticle = MoveParticle & {
  hexDirection?: number;
  hexSpeed?: number;
  hexStep?: number;
};
