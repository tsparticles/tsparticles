import type { IContainer, IParticle } from "./Types.js";
import { type IDelta, originPoint } from "@tsparticles/core";
import { OutMode, OutModeDirection } from "./Types.js";
import type { IOutModeManager } from "./IOutModeManager.js";
import { isPointInside } from "./Utils.js";

const minVelocity = 0;

export class NoneOutMode implements IOutModeManager {
  modes: (OutMode | keyof typeof OutMode)[];
  readonly #container: IContainer;

  constructor(container: IContainer) {
    this.#container = container;
    this.modes = [OutMode.none];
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

    if (
      (particle.options.move.distance.horizontal &&
        (direction === OutModeDirection.left ||
          direction === OutModeDirection.right)) ??
      (particle.options.move.distance.vertical &&
        (direction === OutModeDirection.top ||
          direction === OutModeDirection.bottom))
    ) {
      return;
    }

    const gravityOptions = particle.options.move.gravity,
      container = this.#container,
      canvasSize = container.canvas.size,
      pRadius = particle.getRadius();

    if (!gravityOptions.enable) {
      if (
        (particle.velocity.y > minVelocity &&
          particle.position.y <= canvasSize.height + pRadius) ||
        (particle.velocity.y < minVelocity &&
          particle.position.y >= -pRadius) ||
        (particle.velocity.x > minVelocity &&
          particle.position.x <= canvasSize.width + pRadius) ||
        (particle.velocity.x < minVelocity && particle.position.x >= -pRadius)
      ) {
        return;
      }

      if (
        !isPointInside(
          particle.position,
          container.canvas.size,
          originPoint,
          pRadius,
          direction,
        )
      ) {
        particle.destroy();
      }
    } else {
      const position = particle.position;

      if (
        (!gravityOptions.inverse &&
          position.y > canvasSize.height + pRadius &&
          direction === OutModeDirection.bottom) ||
        (gravityOptions.inverse &&
          position.y < -pRadius &&
          direction === OutModeDirection.top)
      ) {
        particle.destroy();
      }
    }
  }
}
