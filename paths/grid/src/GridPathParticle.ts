import type { ICoordinates } from "@tsparticles/core";
import type { MoveParticle } from "@tsparticles/plugin-move";

export enum GridDirection {
  right,
  down,
  left,
  up,
}

export type GridPathParticle = MoveParticle & {
  grid?: {
    cellPosition: ICoordinates;
    direction: GridDirection;
    speed: number;
  };
};
