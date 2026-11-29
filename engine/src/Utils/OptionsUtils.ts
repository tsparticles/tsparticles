import type { IOptionLoader } from "@tsparticles/core";

import { deepExtend } from "./Utils.js";

export { loadOptionProperty, loadRangeProperty } from "@tsparticles/core";

/**
 *
 * @param obj - The object
 * @param key - The key
 * @param value - The value
 */
export function loadProperty<T extends object, K extends keyof T>(
  obj: T,
  key: K,
  value: T[K] | undefined,
): void {
  if (value !== undefined) {
    obj[key] = value;
  }
}
/**
 *
 * @param obj - The object
 * @param key - The key
 * @param value - The value
 */
export function loadNestedProperty(
  obj: object,
  key: string,
  value: unknown,
): void {
  if (value !== undefined) {
    ((obj as Record<string, unknown>)[key] as IOptionLoader<unknown>).load(
      value as Record<string, unknown>,
    );
  }
}

/**
 *
 * @param obj - The object
 * @param key - The key
 * @param value - The value
 * @param factory - The factory
 */
export function loadLazyProperty(
  obj: object,
  key: string,
  value: unknown,
  factory: () => IOptionLoader<unknown>,
): void {
  if (value !== undefined) {
    const objRecord = obj as Record<string, unknown>;

    objRecord[key] ??= factory() as unknown;
    (objRecord[key] as IOptionLoader<unknown>).load(
      value as Record<string, unknown>,
    );
  }
}

/**
 *
 * @param obj - The object
 * @param key - The key
 * @param value - The value
 */
export function loadExtendProperty<T extends object, K extends keyof T>(
  obj: T,
  key: K,
  value: T[K] | undefined,
): void {
  if (value !== undefined) {
    const keyStr = key as string;

    if (
      keyStr === "__proto__" ||
      keyStr === "constructor" ||
      keyStr === "prototype"
    ) {
      return;
    }

    const objRecord = obj as Record<string, unknown>,
      currentValue = Object.hasOwn(objRecord, keyStr) ? objRecord[keyStr] : {};

    objRecord[keyStr] = deepExtend(currentValue, value);
  }
}
