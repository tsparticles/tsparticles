import type { RangeValue } from "../Types/RangeValue.js";

function requireRandom(random: (() => number) | undefined): () => number {
  if (!random) {
    throw new Error("A random provider is required for this math operation.");
  }

  return random;
}

function getRandomValue(random: () => number): number {
  const value = random();

  return Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 1 - Number.EPSILON)
    : 0;
}

/** Returns the lower endpoint of a number or range value. */
export function getRangeMin(value: RangeValue): number {
  return typeof value === "number" ? value : value.min;
}

/** Returns the upper endpoint of a number or range value. */
export function getRangeMax(value: RangeValue): number {
  return typeof value === "number" ? value : value.max;
}

/** Returns a numeric value, sampling range objects from the provided random source. */
export function getRangeValue(
  value: RangeValue,
  random?: () => number,
): number {
  if (typeof value === "number") {
    return value;
  }

  const max = getRangeMax(value);
  let min = getRangeMin(value);

  if (max === min) {
    min = 0;
  }

  return getRandomValue(requireRandom(random)) * (max - min) + min;
}

/** Copies a range value, or expands it to include the provided value. */
export function setRangeValue(source: RangeValue, value?: number): RangeValue {
  if (source === value || (value === undefined && typeof source === "number")) {
    return source;
  }

  const min = getRangeMin(source),
    max = getRangeMax(source);

  return value !== undefined
    ? {
        min: Math.min(min, value),
        max: Math.max(max, value),
      }
    : setRangeValue(min, max);
}

/** Clamps a value between its inclusive lower and upper bounds. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
