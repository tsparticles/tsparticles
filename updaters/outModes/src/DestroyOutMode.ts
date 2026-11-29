import type { IContainer, IParticle, OutModeDirection } from "./Types.js";
import { OutMode, ParticleOutType } from "./Types.js";
import type { IDelta } from "@tsparticles/core";
import type { IOutModeManager } from "./IOutModeManager.js";
import { minVelocity } from "./Utils.js";

export class DestroyOutMode implements IOutModeManager {
  modes: (OutMode | keyof typeof OutMode)[];

  constructor(_container: IContainer) {
    this.modes = [OutMode.destroy];
  }

  update(
    particle: IParticle,
    direction: OutModeDirection,
    _delta: IDelta,
    outMode: OutMode | keyof typeof OutMode,
  ): void {
    if (!this.modes.includes(outMode)) {
      return;
    }

    switch (particle.outType) {
      case ParticleOutType.normal:
      case ParticleOutType.outside:
        if (particle.isInsideCanvasForOutMode(outMode, direction)) {
          return;
        }

        break;
      case ParticleOutType.inside: {
        const dx = particle.position.x - particle.moveCenter.x,
          dy = particle.position.y - particle.moveCenter.y,
          { x: vx, y: vy } = particle.velocity;

        if (
          (vx < minVelocity && dx > particle.moveCenter.radius) ||
          (vy < minVelocity && dy > particle.moveCenter.radius) ||
          (vx >= minVelocity && dx < -particle.moveCenter.radius) ||
          (vy >= minVelocity && dy < -particle.moveCenter.radius)
        ) {
          return;
        }

        break;
      }
    }

    particle.destroy(true);
  }
}
