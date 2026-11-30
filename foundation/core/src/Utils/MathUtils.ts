const piDeg = 180,
  degToRadFactor = Math.PI / piDeg;

/** Converts degrees to radians. */
export function degToRad(degrees: number): number {
  return degrees * degToRadFactor;
}
