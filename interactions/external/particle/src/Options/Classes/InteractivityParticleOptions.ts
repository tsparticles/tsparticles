import {
  type IOptionLoader,
  type RecursivePartial,
  deepExtend,
  isNull,
  loadProperty,
} from "@tsparticles/core";
import type { IInteractivityParticleOptions } from "../Interfaces/IInteractivityParticleOptions.js";
import type { IInteractivityParticlesOptions } from "@tsparticles/plugin-interactivity";

/** Interactivity particle options class */
export class InteractivityParticleOptions
  implements
    IInteractivityParticleOptions,
    IOptionLoader<IInteractivityParticleOptions>
{
  /** The particle options applied to the interactivity particle */
  options?: RecursivePartial<IInteractivityParticlesOptions>;

  /** Whether to pause the particle when the mouse stops moving */
  pauseOnStop = false;
  /** Whether to replace the cursor with a custom one */
  replaceCursor = false;
  /** The delay in milliseconds before stopping the particle */
  stopDelay = 0;

  load(data?: RecursivePartial<IInteractivityParticleOptions>): void {
    if (isNull(data)) {
      return;
    }

    if (data.options !== undefined) {
      this.options = deepExtend(
        {},
        data.options,
      ) as RecursivePartial<IInteractivityParticlesOptions>;
    }

    loadProperty(this, "replaceCursor", data.replaceCursor);
    loadProperty(this, "pauseOnStop", data.pauseOnStop);
    loadProperty(this, "stopDelay", data.stopDelay);
  }
}
