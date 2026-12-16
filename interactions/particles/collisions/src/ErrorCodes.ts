/**
 * Stable error codes owned by the particles collisions interaction.
 *
 * Codes are never reused after a release: each code maps to exactly one English
 * message template in {@link "./ErrorMessages.js"} and to one row on the website errors
 * page (`https://particles.js.org/errors/#TSP-xxxx`).
 *
 * The interaction keeps this catalog package-local.
 */
export const ErrorCodes = {
  /** The particle overlaps and cannot be placed */
  overlapNotPlaced: "TSP-4001",
} as const;
