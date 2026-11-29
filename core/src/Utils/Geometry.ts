import type { ICoordinates } from "../Interfaces/ICoordinates.js";

/** Gets the signed deltas and Euclidean distance between two coordinates. */
export function getDistances(
  pointA: ICoordinates,
  pointB: ICoordinates,
): { distance: number; dx: number; dy: number } {
  const dx = pointA.x - pointB.x,
    dy = pointA.y - pointB.y;

  return { dx, dy, distance: Math.hypot(dx, dy) };
}

/** Gets the squared distance between two coordinates. */
export function getDistanceSq(
  pointA: ICoordinates,
  pointB: ICoordinates,
): number {
  const dx = pointA.x - pointB.x,
    dy = pointA.y - pointB.y;

  return dx * dx + dy * dy;
}

/** Gets the distance between two coordinates. */
export function getDistance(
  pointA: ICoordinates,
  pointB: ICoordinates,
): number {
  return Math.sqrt(getDistanceSq(pointA, pointB));
}

/** Checks whether two coordinates are within the given distance. */
export function checkDistance(
  pointA: ICoordinates,
  pointB: ICoordinates,
  distance: number,
): boolean {
  return getDistanceSq(pointA, pointB) <= distance * distance;
}
