import {
  type IOptionLoader,
  type RecursivePartial,
  ValueWithRandom,
  isNull,
  loadProperty,
} from "@tsparticles/core";
import type { ILifeDuration } from "../Interfaces/ILifeDuration.js";

/** Life duration options class */
export class LifeDuration
  extends ValueWithRandom
  implements ILifeDuration, IOptionLoader<ILifeDuration>
{
  /** Enables the life duration sync */
  sync = false;
  /**
   * Loads the life duration from data
   * @param data - The data to handle
   */
  override load(data?: RecursivePartial<ILifeDuration>): void {
    if (isNull(data)) {
      return;
    }

    super.load(data);

    loadProperty(this, "sync", data.sync);
  }
}
