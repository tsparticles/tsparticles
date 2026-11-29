import {
  type RecursivePartial,
  ValueWithRandom,
  isNull,
} from "@tsparticles/core";
import type { IParticlesBounce } from "../../Types.js";

class ParticlesBounceFactor extends ValueWithRandom {
  override value = 1;
}

export class CollisionsBounce implements IParticlesBounce {
  readonly horizontal = new ParticlesBounceFactor();
  readonly vertical = new ParticlesBounceFactor();

  load(data?: RecursivePartial<IParticlesBounce>): void {
    if (isNull(data)) {
      return;
    }

    this.horizontal.load(data.horizontal);
    this.vertical.load(data.vertical);
  }
}
