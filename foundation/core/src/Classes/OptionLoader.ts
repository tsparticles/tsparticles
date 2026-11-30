import type { IOptionLoader } from "../Interfaces/IOptionLoader.js";
import type { RecursivePartial } from "../Types/RecursivePartial.js";
import { isNull } from "../Utils/TypeUtils.js";

/** Base class for loading partial data into an options class. */
export abstract class OptionLoader<T> implements IOptionLoader<T> {
  load(data?: RecursivePartial<T>): void {
    if (!isNull(data)) {
      this.doLoad(data);
    }
  }

  protected abstract doLoad(data: RecursivePartial<T>): void;
}
