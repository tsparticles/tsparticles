import type { LinkParticle } from "./Types.js";

function setFrequency(key: string, dictionary: Map<string, number>, random: () => number): number {
  let res = dictionary.get(key);

  if (res === undefined) {
    res = random();

    dictionary.set(key, res);
  }

  return res;
}

/**
 * @param p1 - the first particle
 * @param p2 - the second particle
 * @returns the canonical link key
 */
function getPairKey(p1: LinkParticle, p2: LinkParticle): string {
  const firstId = p1.id,
    secondId = p2.id;

  return firstId < secondId ? `${firstId}_${secondId}` : `${secondId}_${firstId}`;
}

/**
 * @param p1 - the first particle
 * @param p2 - the second particle
 * @param p3 - the third particle
 * @returns the canonical triangle key
 */
function getTriangleKey(p1: LinkParticle, p2: LinkParticle, p3: LinkParticle): string {
  let firstId = p1.id,
    secondId = p2.id,
    thirdId = p3.id;

  if (firstId > secondId) {
    const tmp = firstId;

    firstId = secondId;
    secondId = tmp;
  }

  if (secondId > thirdId) {
    const tmp = secondId;

    secondId = thirdId;
    thirdId = tmp;
  }

  if (firstId > secondId) {
    const tmp = firstId;

    firstId = secondId;
    secondId = tmp;
  }

  return `${firstId}_${secondId}_${thirdId}`;
}

/**
 * @param p1 - the first particle
 * @param p2 - the second particle
 * @param dictionary - the dictionary
 * @param random - the random function
 * @returns the link frequency
 */
export function setLinkFrequency(
  p1: LinkParticle,
  p2: LinkParticle,
  dictionary: Map<string, number>,
  random: () => number,
): number {
  return setFrequency(getPairKey(p1, p2), dictionary, random);
}

/**
 * @param p1 - the first particle
 * @param p2 - the second particle
 * @param p3 - the third particle
 * @param dictionary - the dictionary
 * @param random - the random function
 * @returns the triangle frequency
 */
export function setTriangleFrequency(
  p1: LinkParticle,
  p2: LinkParticle,
  p3: LinkParticle,
  dictionary: Map<string, number>,
  random: () => number,
): number {
  return setFrequency(getTriangleKey(p1, p2, p3), dictionary, random);
}
