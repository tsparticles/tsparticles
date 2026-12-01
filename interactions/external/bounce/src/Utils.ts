import {
  type BaseRange,
  Circle,
  type ICircleBouncer,
  type ICoordinates,
  type IRangeValue,
  Rectangle,
  type SingleOrMultiple,
  Vector,
  circleBounce,
  double,
  getRangeValue,
  half,
  minRadius,
  none,
  safeDocument,
  squareExp,
} from "@tsparticles/core";
import {
  type DivEvent,
  DivType,
  type IInteractivityData,
  type InteractivityRuntimeParticle,
  divModeExecute,
} from "@tsparticles/plugin-interactivity";
import type { BounceContainer } from "./Types.js";
import type { IRectSideResult } from "./IRectSideResult.js";

interface IBounds {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

function calculateBounds(point: ICoordinates, radius: number): IBounds {
  return {
    bottom: point.y + radius,
    left: point.x - radius,
    right: point.x + radius,
    top: point.y - radius,
  };
}

function circleBounceDataFromParticle(particle: InteractivityRuntimeParticle): ICircleBouncer {
  return {
    position: particle.getPosition(),
    radius: particle.getRadius(),
    mass: particle.getMass(),
    velocity: particle.velocity,
    factor: Vector.create(
      getRangeValue(particle.options.bounce.horizontal.value, particle.container.engine.getRandomFn()),
      getRangeValue(particle.options.bounce.vertical.value, particle.container.engine.getRandomFn()),
    ),
  };
}

const halfPI = Math.PI * half,
  toleranceFactor = 10;

interface RectSideBounceData {
  /**
   * bounce factor
   */
  factor: number;
  /**
   * particle bounce other side
   */
  pOtherSide: IRangeValue;
  /**
   * particle bounce side
   */
  pSide: IRangeValue;
  /**
   * rectangle bounce other side
   */
  rectOtherSide: IRangeValue;
  /**
   * rectangle bounce side
   */
  rectSide: IRangeValue;
  /**
   * particle velocity
   */
  velocity: number;
}

/**
 * Processes particle bounce within a given area
 * @param container - The bounce container
 * @param position - The center position of the bounce effect
 * @param radius - The radius of the bounce effect
 * @param area - The area to query particles from
 * @param enabledCb - Callback to check if a particle should bounce
 */
function processBounce(
  container: BounceContainer,
  position: ICoordinates,
  radius: number,
  area: BaseRange,
  enabledCb: (p: InteractivityRuntimeParticle) => boolean,
  divBounds?: IBounds,
): void {
  const query = container.particles.grid.query(area, p => enabledCb(p));

  for (const particle of query) {
    if (area instanceof Circle) {
      circleBounce(circleBounceDataFromParticle(particle), {
        position,
        radius,
        mass: radius ** squareExp * halfPI,
        velocity: Vector.origin,
        factor: Vector.origin,
      });
    } else if (area instanceof Rectangle) {
      rectBounce(particle, divBounds ?? calculateBounds(position, radius));
    }
  }
}

/**
 * Processes bounce for a single CSS selector element
 * @param container - The bounce container
 * @param selector - The CSS selector string
 * @param div - The div event configuration
 * @param bounceCb - Callback to execute bounce with position, radius and area
 */
function singleSelectorBounce(
  container: BounceContainer,
  selector: string,
  div: DivEvent,
  bounceCb: (position: ICoordinates, radius: number, range: BaseRange, divBounds?: IBounds) => void,
): void {
  const query = safeDocument().querySelectorAll(selector);

  if (!query.length) {
    return;
  }

  query.forEach(item => {
    const elem = item as HTMLElement,
      pxRatio = container.retina.pixelRatio,
      pos = {
        x: (elem.offsetLeft + elem.offsetWidth * half) * pxRatio,
        y: (elem.offsetTop + elem.offsetHeight * half) * pxRatio,
      },
      radius = elem.offsetWidth * half * pxRatio,
      tolerance = toleranceFactor * pxRatio,
      area =
        div.type === DivType.circle
          ? new Circle(pos.x, pos.y, radius + tolerance)
          : new Rectangle(
              elem.offsetLeft * pxRatio - tolerance,
              elem.offsetTop * pxRatio - tolerance,
              elem.offsetWidth * pxRatio + tolerance * double,
              elem.offsetHeight * pxRatio + tolerance * double,
            );

    bounceCb(pos, radius, area, {
      bottom: (elem.offsetTop + elem.offsetHeight) * pxRatio,
      left: elem.offsetLeft * pxRatio,
      right: (elem.offsetLeft + elem.offsetWidth) * pxRatio,
      top: elem.offsetTop * pxRatio,
    });
  });
}

/**
 * Handles bounce from HTML div elements
 * @param container - The bounce container
 * @param divs - Single or multiple div event configurations
 * @param bounceMode - The bounce mode identifier
 * @param enabledCb - Callback to check if a particle should bounce
 */
export function divBounce(
  container: BounceContainer,
  divs: SingleOrMultiple<DivEvent>,
  bounceMode: string,
  enabledCb: (p: InteractivityRuntimeParticle) => boolean,
): void {
  divModeExecute(bounceMode, divs, (selector, div): void => {
    singleSelectorBounce(container, selector, div, (pos, radius, area, divBounds): void => {
      processBounce(container, pos, radius, area, enabledCb, divBounds);
    });
  });
}

/**
 * Handles mouse-based particle bounce
 * @param container - The bounce container
 * @param interactivityData - The interactivity data containing mouse position
 * @param enabledCb - Callback to check if a particle should bounce
 */
export function mouseBounce(
  container: BounceContainer,
  interactivityData: IInteractivityData,
  enabledCb: (p: InteractivityRuntimeParticle) => boolean,
): void {
  const pxRatio = container.retina.pixelRatio,
    tolerance = toleranceFactor * pxRatio,
    mousePos = interactivityData.mouse.position,
    radius = container.retina.bounceModeDistance;

  if (!radius || radius < minRadius || !mousePos) {
    return;
  }

  processBounce(container, mousePos, radius, new Circle(mousePos.x, mousePos.y, radius + tolerance), enabledCb);
}

/**
 * Calculates the bounce on a rectangle side
 * @param data - the rectangle side bounce values
 * @returns the rectangle side bounce values
 */
function rectSideBounce(data: RectSideBounceData): IRectSideResult {
  const res: IRectSideResult = { bounced: false },
    { pSide, pOtherSide, rectSide, rectOtherSide, velocity, factor } = data;

  if (
    pOtherSide.min < rectOtherSide.min ||
    pOtherSide.min > rectOtherSide.max ||
    pOtherSide.max < rectOtherSide.min ||
    pOtherSide.max > rectOtherSide.max
  ) {
    return res;
  }

  if (
    (pSide.max >= rectSide.min && pSide.max <= (rectSide.max + rectSide.min) * half && velocity > none) ||
    (pSide.min <= rectSide.max && pSide.min > (rectSide.max + rectSide.min) * half && velocity < none)
  ) {
    res.velocity = velocity * -factor;
    res.bounced = true;
  }

  return res;
}

/**
 * Executes the bounce between a particle and div bounds
 * @param particle - the particle to bounce
 * @param divBounds - the div bounds to bounce
 */
export function rectBounce(particle: InteractivityRuntimeParticle, divBounds: IBounds): void {
  const pPos = particle.getPosition(),
    size = particle.getRadius(),
    bounds = calculateBounds(pPos, size),
    bounceOptions = particle.options.bounce,
    resH = rectSideBounce({
      pSide: {
        min: bounds.left,
        max: bounds.right,
      },
      pOtherSide: {
        min: bounds.top,
        max: bounds.bottom,
      },
      rectSide: {
        min: divBounds.left,
        max: divBounds.right,
      },
      rectOtherSide: {
        min: divBounds.top,
        max: divBounds.bottom,
      },
      velocity: particle.velocity.x,
      factor: getRangeValue(bounceOptions.horizontal.value, particle.container.engine.getRandomFn()),
    });

  if (resH.bounced) {
    if (resH.velocity !== undefined) {
      particle.velocity.x = resH.velocity;
    }

    if (resH.position !== undefined) {
      particle.position.x = resH.position;
    }
  }

  const resV = rectSideBounce({
    pSide: {
      min: bounds.top,
      max: bounds.bottom,
    },
    pOtherSide: {
      min: bounds.left,
      max: bounds.right,
    },
    rectSide: {
      min: divBounds.top,
      max: divBounds.bottom,
    },
    rectOtherSide: {
      min: divBounds.left,
      max: divBounds.right,
    },
    velocity: particle.velocity.y,
    factor: getRangeValue(bounceOptions.vertical.value, particle.container.engine.getRandomFn()),
  });

  if (resV.bounced) {
    if (resV.velocity !== undefined) {
      particle.velocity.y = resV.velocity;
    }

    if (resV.position !== undefined) {
      particle.position.y = resV.position;
    }
  }
}
