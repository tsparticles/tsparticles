import {
  type BaseRange,
  Circle,
  type ICoordinates,
  type IPluginManager,
  Vector,
  clamp,
  getDistance,
  identity,
  minRadius,
} from "@tsparticles/core";
import type {
  IInteractivityData,
  InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import type { AttractContainer } from "./Types.js";

const minFactor = 1,
  updateVector = Vector.origin;

/**
 * Processes particle attraction within a given area
 * @param pluginManager - The plugin manager instance
 * @param container - The attract container
 * @param position - The center position of the attraction
 * @param attractRadius - The radius of the attraction effect
 * @param area - The area to query particles from
 * @param queryCb - Callback to filter which particles to attract
 * @param onAttractParticle - Callback invoked after a particle is selected for attraction
 */
function processAttract(
  pluginManager: IPluginManager,
  container: AttractContainer,
  position: ICoordinates,
  attractRadius: number,
  area: BaseRange,
  queryCb: (p: InteractivityRuntimeParticle) => boolean,
  onAttractParticle?: (particle: InteractivityRuntimeParticle) => void,
): void {
  const attractOptions = container.actualOptions.interactivity?.modes.attract;

  if (!attractOptions) {
    return;
  }

  const query = container.particles.grid.query(area, queryCb);

  for (const particle of query) {
    const dx = particle.position.x - position.x,
      dy = particle.position.y - position.y,
      distance = getDistance({ x: 0, y: 0 }, { x: dx, y: dy }),
      velocity = attractOptions.speed * attractOptions.factor,
      attractFactor = clamp(
        pluginManager.getEasing(attractOptions.easing)(
          identity - distance / attractRadius,
        ) * velocity,
        minFactor,
        attractOptions.maxSpeed,
      );

    updateVector.x = !distance ? velocity : (dx / distance) * attractFactor;
    updateVector.y = !distance ? velocity : (dy / distance) * attractFactor;

    onAttractParticle?.(particle);
    particle.position.subFrom(updateVector);
  }
}

/**
 * Handles click-based particle attraction
 * @param pluginManager - The plugin manager instance
 * @param container - The attract container
 * @param interactivityData - The interactivity data containing mouse position
 * @param enabledCb - Callback to check if a particle should be attracted
 * @param onAttractParticle - Callback invoked after a particle is selected for attraction
 */
export function clickAttract(
  pluginManager: IPluginManager,
  container: AttractContainer,
  interactivityData: IInteractivityData,
  enabledCb: (particle: InteractivityRuntimeParticle) => boolean,
  onAttractParticle?: (particle: InteractivityRuntimeParticle) => void,
): void {
  container.attract ??= { particles: [] };

  const { attract } = container;

  if (!attract.finish) {
    attract.count ??= 0;
    attract.count++;

    if (attract.count === container.particles.count) {
      attract.finish = true;
    }
  }

  if (attract.clicking) {
    const mousePos = interactivityData.mouse.clickPosition,
      attractRadius = container.retina.attractModeDistance;

    if (!attractRadius || attractRadius < minRadius || !mousePos) {
      return;
    }

    processAttract(
      pluginManager,
      container,
      mousePos,
      attractRadius,
      new Circle(mousePos.x, mousePos.y, attractRadius),
      (p: InteractivityRuntimeParticle) => enabledCb(p),
      onAttractParticle,
    );
  } else if (attract.clicking === false) {
    attract.particles = [];
  }
}

/**
 * Handles hover-based particle attraction
 * @param pluginManager - The plugin manager instance
 * @param container - The attract container
 * @param interactivityData - The interactivity data containing mouse position
 * @param enabledCb - Callback to check if a particle should be attracted
 * @param onAttractParticle - Callback invoked after a particle is selected for attraction
 */
export function hoverAttract(
  pluginManager: IPluginManager,
  container: AttractContainer,
  interactivityData: IInteractivityData,
  enabledCb: (particle: InteractivityRuntimeParticle) => boolean,
  onAttractParticle?: (particle: InteractivityRuntimeParticle) => void,
): void {
  const mousePos = interactivityData.mouse.position,
    attractRadius = container.retina.attractModeDistance;

  if (!attractRadius || attractRadius < minRadius || !mousePos) {
    return;
  }

  processAttract(
    pluginManager,
    container,
    mousePos,
    attractRadius,
    new Circle(mousePos.x, mousePos.y, attractRadius),
    (p: InteractivityRuntimeParticle) => enabledCb(p),
    onAttractParticle,
  );
}
