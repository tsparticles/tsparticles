import { type IRangeColor, deepExtend } from "@tsparticles/core";

/** Copies a light color setting into the structural value shape used by the core color provider. */
export function loadColorOption(
  source: IRangeColor,
  data: unknown,
): IRangeColor {
  if (data === undefined) {
    return source;
  }

  if (typeof data === "string") {
    return { value: data };
  }

  return data && typeof data === "object"
    ? (deepExtend(undefined, data) as IRangeColor)
    : source;
}
