import {
  type IOptionLoader,
  type RangeValue,
  type RecursivePartial,
  isNull,
  loadProperty,
  loadRangeProperty,
} from "@tsparticles/core";
import type { IParticlesRepulse } from "../Interfaces/IParticlesRepulse.js";

/** Particles repulse options class */
export class ParticlesRepulse
  implements IParticlesRepulse, IOptionLoader<IParticlesRepulse>
{
  /** Repulse distance */
  distance: RangeValue = 1;
  /** Repulse duration */
  duration: RangeValue = 1;
  /** Enables particle repulse */
  enabled = false;
  /** Repulse factor */
  factor: RangeValue = 1;
  /** Repulse speed */
  speed: RangeValue = 1;
  /** Value inherited from the engine's random value options. */
  value: RangeValue = 0;

  load(data?: RecursivePartial<IParticlesRepulse>): void {
    if (isNull(data)) {
      return;
    }

    loadRangeProperty(this, "value", data.value);
    loadProperty(this, "enabled", data.enabled);
    loadRangeProperty(this, "distance", data.distance);
    loadRangeProperty(this, "duration", data.duration);
    loadRangeProperty(this, "factor", data.factor);
    loadRangeProperty(this, "speed", data.speed);
  }
}
