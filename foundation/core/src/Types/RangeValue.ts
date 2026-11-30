import type { IRangeValue } from "./IRangeValue.js";

/** Numeric value that can be a fixed number or a min/max range object. */
export type RangeValue = number | IRangeValue;
