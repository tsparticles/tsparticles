/** Checks whether a value is a number. */
export function isNumber(value: unknown): value is number {
  return typeof value === "number";
}

/** Checks whether a value is a function. */
export function isFunction(
  value: unknown,
): value is (...args: unknown[]) => unknown {
  return typeof value === "function";
}

/** Checks whether a value is a string. */
export function isString(value: unknown): value is string {
  return typeof value === "string";
}

/** Checks whether a value is null or undefined. */
export function isNull(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

/** Converts a value to a valid enum member, falling back when it is not a member. */
export function toEnumValue<T extends Record<string, string | number>>(
  enumObject: T,
  value: unknown,
  defaultValue: T[keyof T],
): T[keyof T] {
  return Object.values(enumObject).includes(value as T[keyof T])
    ? (value as T[keyof T])
    : defaultValue;
}
