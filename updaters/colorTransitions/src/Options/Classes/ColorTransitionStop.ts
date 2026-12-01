import { type IOptionLoader, OptionsColor, type RecursivePartial, isNull, loadProperty } from "@tsparticles/core";
import type { IColorTransitionStop } from "../Interfaces/IColorTransitions.js";

/** Color transition stop options class */
export class ColorTransitionStop implements IColorTransitionStop, IOptionLoader<IColorTransitionStop> {
  /** The stop position in the transition, between 0 and 1 */
  offset = 0;
  /** The stop color */
  value = new OptionsColor();

  readonly #warn;

  constructor(warn?: (message: string) => void) {
    this.#warn = warn;
  }

  /**
   * Loads the color transition stop from data
   * @param data - The data to handle
   */
  load(data?: RecursivePartial<IColorTransitionStop>): void {
    if (isNull(data)) {
      return;
    }

    if (data.offset !== undefined) {
      if (Number.isFinite(data.offset) && data.offset >= 0 && data.offset <= 1) {
        loadProperty(this, "offset", data.offset);
      } else {
        this.#warn?.(
          `[tsParticles ColorTransitions] Ignoring invalid color transition stop offset: ${String(data.offset)}. Expected a finite number between 0 and 1.`,
        );
      }
    }

    this.value = OptionsColor.create(this.value, data.value);
  }
}
