import {
  type IOptionLoader,
  type RecursivePartial,
  isNull,
} from "@tsparticles/core";
import type { IPixelsOptions } from "../Interfaces/IPixelsOptions.js";

export class PixelsOptions
  implements IPixelsOptions, IOptionLoader<IPixelsOptions>
{
  offset = 4;

  load(data?: RecursivePartial<IPixelsOptions>): void {
    if (isNull(data)) {
      return;
    }

    if (data.offset !== undefined) {
      this.offset = data.offset;
    }
  }
}
