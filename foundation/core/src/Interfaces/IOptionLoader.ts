import type { RecursivePartial } from "../Types/RecursivePartial.js";

/** Loads partial option data into an options instance. */
export interface IOptionLoader<T> {
  /** Copies the provided partial options into this instance. */
  load(data?: RecursivePartial<T>): void;
}
