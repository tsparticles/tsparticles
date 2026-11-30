/**
 * Merges source values into a destination object while ignoring prototype-polluting keys.
 * @param destination - The object to update.
 * @param sources - Values to merge into the destination.
 * @returns The merged value.
 */
export function deepExtend(
  destination: unknown,
  ...sources: unknown[]
): unknown {
  for (const source of sources) {
    if (source === null || source === undefined) {
      continue;
    }

    if (typeof source !== "object") {
      destination = source;

      continue;
    }

    if (Array.isArray(source)) {
      if (!Array.isArray(destination)) {
        destination = [];
      }
    } else if (
      typeof destination !== "object" ||
      destination === null ||
      Array.isArray(destination)
    ) {
      destination = Object.create(null) as Record<string, unknown>;
    }

    const sourceKeys = Object.keys(source),
      hasNested = sourceKeys.some((key) => {
        const value = (source as Record<string, unknown>)[key];

        return value !== null && typeof value === "object";
      });

    if (!hasNested) {
      const sourceDict = source as Record<string, unknown>,
        destDict = destination as Record<string, unknown>;

      for (const key of sourceKeys) {
        if (isForbiddenKey(key)) {
          continue;
        }

        const value = sourceDict[key];

        if (value !== undefined) {
          destDict[key] = value;
        }
      }

      continue;
    }

    for (const key of sourceKeys) {
      if (isForbiddenKey(key)) {
        continue;
      }

      const sourceDict = source as Record<string, unknown>,
        destDict = destination as Record<string, unknown>,
        value = sourceDict[key];

      destDict[key] = Array.isArray(value)
        ? value.map((item) => deepExtend(undefined, item))
        : deepExtend(destDict[key], value);
    }
  }

  return destination;
}

/**
 * Checks whether a key should be rejected during object traversal.
 * @param key - The key to validate.
 * @returns `true` if the key is forbidden.
 */
function isForbiddenKey(key: string): boolean {
  return key === "__proto__" || key === "constructor" || key === "prototype";
}
