import type { ICoordinates } from "@tsparticles/core";
import type { MoveParticle } from "@tsparticles/plugin-move";

export type GridPathParticle = MoveParticle & {
  grid?: {
    cellPosition: ICoordinates;
    direction: number;
    speed: number;
  };
};
