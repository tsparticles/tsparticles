import type { SingleOrMultiple } from "../Types/SingleOrMultiple.js";

function getRandomValue(random: () => number): number {
  const value = random();

  return Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 1 - Number.EPSILON)
    : 0;
}

/** Checks whether a value matches the single value or an entry in an array. */
export function isInArray<T>(value: T, array: SingleOrMultiple<T>): boolean {
  return value === array || (Array.isArray(array) && array.includes(value));
}

/** Returns a value from an array by index or from a provided random source. */
export function itemFromArray<T>(
  array: T[],
  index?: number,
  useIndex = true,
  random?: () => number,
): T | undefined {
  if (index !== undefined && useIndex) {
    return array[index % array.length];
  }

  if (!random) {
    throw new Error(
      "A random provider is required to select an array item without an index.",
    );
  }

  return array[Math.floor(getRandomValue(random) * array.length)];
}

/** Applies a callback to the single value or every value in an array. */
export function executeOnSingleOrMultiple<T, U = void>(
  obj: SingleOrMultiple<T>,
  callback: (obj: T, index: number) => U,
): SingleOrMultiple<U> {
  return Array.isArray(obj) ? obj.map(callback) : callback(obj, 0);
}

/** Selects a single value or an entry from a single-or-multiple value. */
export function itemFromSingleOrMultiple<T>(
  obj: SingleOrMultiple<T>,
  index?: number,
  useIndex?: boolean,
  random?: () => number,
): T | undefined {
  return Array.isArray(obj) ? itemFromArray(obj, index, useIndex, random) : obj;
}
