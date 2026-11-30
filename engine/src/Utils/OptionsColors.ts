import {
  type IColorProvider,
  type IOptionsColor,
  OptionsColor,
  isNull,
  rangeColorToOklch,
} from "@tsparticles/core";
import { midColorValue, randomColorValue } from "../Core/Utils/Constants.js";

type ColorValue = IOptionsColor["value"];

function hasRange(value: object): boolean {
  return (
    "min" in value ||
    "max" in value ||
    Object.values(value).some(
      (channel: unknown) =>
        !!channel && typeof channel === "object" && hasRange(channel),
    )
  );
}

function normalizeValue(
  provider: IColorProvider,
  value: ColorValue,
): ColorValue {
  if (value === "" || value === midColorValue || value === randomColorValue) {
    return value;
  }

  if (Array.isArray(value)) {
    // Keep palette selection, including nested palettes, at the point where the color is used.
    return value.map((entry) => normalizeValue(provider, entry)) as ColorValue;
  }

  if (
    typeof value === "object" &&
    (isNull(value) ||
      ("l" in value &&
        typeof value.l === "number" &&
        "c" in value &&
        typeof value.c === "number" &&
        "h" in value &&
        typeof value.h === "number" &&
        "a" in value &&
        typeof value.a === "number") ||
      hasRange(value))
  ) {
    return value;
  }

  return rangeColorToOklch(provider, { value }) ?? value;
}

export function normalizeOptionColor(
  provider: IColorProvider,
  color: OptionsColor | undefined,
): void {
  if (color) {
    color.value = normalizeValue(provider, color.value);
  }
}

/** Normalizes concrete colors owned by the option loaders after their source options have been applied. */
export function normalizeOptionsColors(
  provider: IColorProvider,
  options: object,
): void {
  const visited = new WeakSet<object>();

  function visit(value: unknown): void {
    if (!value || typeof value !== "object" || visited.has(value)) {
      return;
    }

    if (
      !("load" in value && typeof value.load === "function") &&
      !Array.isArray(value) &&
      Object.getPrototypeOf(value) !== Object.prototype
    ) {
      return;
    }

    visited.add(value);

    if (value instanceof OptionsColor) {
      normalizeOptionColor(provider, value);

      return;
    }

    for (const child of Object.values(value)) {
      visit(child);
    }
  }

  visit(options);
}
