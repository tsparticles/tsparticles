import type { MoveParticle } from "@tsparticles/plugin-move";
import type { Vector } from "@tsparticles/core";

export type CurvesPathParticle = MoveParticle & {
  curveVelocity?: Vector;
  pathGen?: () => number;
};
