import type { IOptionLoader } from "../Options/Interfaces/IOptionLoader.js";
import { OptionLoader } from "@tsparticles/core";
import type { RecursivePartial } from "../Types/RecursivePartial.js";

export { OptionLoader };

/**
 *
 * @param options - The options to handle
 * @param sourceOptionsArr - The sourceOptionsArr
 */
export function loadOptions<T>(
  options: IOptionLoader<T>,
  ...sourceOptionsArr: RecursivePartial<T | undefined>[]
): void {
  for (const sourceOptions of sourceOptionsArr) {
    options.load(sourceOptions);
  }
}
