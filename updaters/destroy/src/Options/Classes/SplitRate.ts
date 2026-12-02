import { ValueWithRandom } from "@tsparticles/core";

/** Split rate options class */
export class SplitRate extends ValueWithRandom {
  override value = { min: 4, max: 9 };
}
