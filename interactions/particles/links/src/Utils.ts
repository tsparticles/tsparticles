import type { LinkParticle } from "./Types.js";

/**
 * @param ids - The ids
 * @returns the link key
 */
export function getLinkKey(ids: number[]): string {
  return [...ids].sort((a, b) => a - b).join("_");
}

/**
 * @param particles - The particles
 * @param dictionary - The dictionary
 * @param random - The random function
 * @returns the link frequency
 */
export function setLinkFrequency(
  particles: LinkParticle[],
  dictionary: Map<string, number>,
  random: () => number,
): number {
  const key = getLinkKey(particles.map((particle) => particle.id));
  let frequency = dictionary.get(key);

  if (frequency === undefined) {
    frequency = random();
    dictionary.set(key, frequency);
  }

  return frequency;
}
