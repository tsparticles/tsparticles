import type { ICircleBouncer } from "../Interfaces/ICircleBouncer.js";
import { Vector } from "./Vectors.js";

/** Executes the circle bounce between two particles. */
export function circleBounce(p1: ICircleBouncer, p2: ICircleBouncer): void {
  const { x: xVelocityDiff, y: yVelocityDiff } = p1.velocity.sub(p2.velocity),
    [pos1, pos2] = [p1.position, p2.position],
    xDist = pos2.x - pos1.x,
    yDist = pos2.y - pos1.y;

  // Prevent accidental overlap of particles.
  if (xVelocityDiff * xDist + yVelocityDiff * yDist < 0) {
    return;
  }

  const angle = -Math.atan2(yDist, xDist),
    m1 = p1.mass,
    m2 = p2.mass,
    u1 = p1.velocity.rotate(angle),
    u2 = p2.velocity.rotate(angle),
    v1 = Vector.create(
      (u1.x * (m1 - m2)) / (m1 + m2) + (u2.x * 2 * m2) / (m1 + m2),
      u1.y,
    ),
    v2 = Vector.create(
      (u2.x * (m1 - m2)) / (m1 + m2) + (u1.x * 2 * m2) / (m1 + m2),
      u2.y,
    ),
    vFinal1 = v1.rotate(-angle),
    vFinal2 = v2.rotate(-angle);

  p1.velocity.x = vFinal1.x * p1.factor.x;
  p1.velocity.y = vFinal1.y * p1.factor.y;
  p2.velocity.x = vFinal2.x * p2.factor.x;
  p2.velocity.y = vFinal2.y * p2.factor.y;
}
