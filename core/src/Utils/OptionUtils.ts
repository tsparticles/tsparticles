import type { IOptionLoader } from "../Interfaces/IOptionLoader.js";
import type { RangeValue } from "../Types/RangeValue.js";
import type { RecursivePartial } from "../Types/RecursivePartial.js";

/** Loads a defined value into an option property. */
export function loadProperty<T extends object, K extends keyof T>(
  obj: T,
  key: K,
  value: T[K] | undefined,
): void {
  if (value !== undefined) {
    obj[key] = value;
  }
}

/** Loads a numeric value or range into an options property, copying range objects. */
export function loadRangeProperty<T extends object>(
  obj: T,
  key: keyof T,
  value: RangeValue | undefined,
): void {
  if (value !== undefined) {
    const range =
      typeof value === "number"
        ? value
        : {
            min: Math.min(value.min, value.max),
            max: Math.max(value.min, value.max),
          };

    (obj as Record<string, unknown>)[key as string] = range;
  }
}

/** Loads a lazily initialized option property from multiple partial sources. */
export function loadOptionProperty<T>(
  obj: object,
  key: string,
  optionClass: new () => IOptionLoader<T>,
  ...sources: (object | undefined)[]
): void {
  const objRecord = obj as Record<string, IOptionLoader<T>>;

  objRecord[key] ??= new optionClass();

  const target = objRecord[key];

  for (const source of sources) {
    target.load(
      (source as Record<string, RecursivePartial<T> | undefined> | undefined)?.[
        key
      ],
    );
  }
}
