import {
  type HdrMode,
  type IOklch,
  type IOklcha,
  type IShapeDrawData,
  Vector,
  clamp,
  defaultAlpha,
  getRangeValue,
  getStyleFromOklch,
  half,
  millisecondsToSeconds,
  none,
} from "@tsparticles/core";
import type {
  IRibbonColorAnimation,
  RibbonParticle,
} from "./RibbonParticle.js";

const percentDenominator = 100;

enum AlterType {
  darken = "darken",
  enlighten = "enlighten",
}

function getOklchFromAnimation(
  animation?: IRibbonColorAnimation,
): IOklcha | undefined {
  return animation === undefined
    ? undefined
    : {
        a: animation.a,
        c: animation.c.value,
        h: animation.h.value,
        l: animation.l.value,
      };
}

function alterOklch(
  color: IOklch | IOklcha,
  type: AlterType,
  value: number,
): IOklcha {
  return {
    ...color,
    a: "a" in color ? color.a : defaultAlpha,
    l: clamp(
      color.l + (type === AlterType.darken ? -1 : 1) * value,
      none,
      percentDenominator,
    ),
  };
}

interface IRibbonDrawData {
  a: Vector;
  b: Vector;
  c: Vector;
  d?: Vector;
  fill: boolean;
  stroke: boolean;
}

const defaultParticleDist = 8,
  defaultMass = 1,
  defaultDrag = 0.05,
  defaultVelocityInherit = 5,
  defaultOscillationSpeed = 3,
  defaultOscillationDistance = 40,
  defaultAngle = 45,
  defaultPointCount = 30,
  minPointCount = 4,
  noPoint = 0,
  firstPoint = 1,
  secondPoint = 2,
  lineWidth = 1,
  randomTimeFactor = 100,
  degrees = 180,
  fixedDurationFrames = 50,
  fixedDuration = firstPoint / fixedDurationFrames,
  minDelta = 1e-6,
  maxVelocityInherit = 800,
  noDistance = 0;

/**
 *
 * @param particle - The particle to process
 * @param width - The width
 * @param height - The height
 */
export function setRibbonBounds(
  particle: RibbonParticle,
  width: number,
  height: number,
): void {
  particle.ribbonBounds = Vector.create(width, height);
}

/**
 *
 * @param particle - The particle to process
 * @returns the mass
 */
function getMass(particle: RibbonParticle): number {
  return particle.ribbonMass ?? defaultMass;
}

/**
 *
 * @param particle - The particle to process
 * @returns the drag
 */
function getDrag(particle: RibbonParticle): number {
  return particle.ribbonDrag ?? defaultDrag;
}

/**
 *
 * @param particle - The particle to process
 * @returns the velocity inherit factor
 */
function getVelocityInherit(particle: RibbonParticle): number {
  return particle.ribbonVelocityInherit ?? defaultVelocityInherit;
}

/**
 *
 * @param particle - The particle to process
 * @returns the distance
 */
function getParticleDist(particle: RibbonParticle): number {
  return particle.ribbonParticleDist ?? defaultParticleDist;
}

/**
 *
 * @param particle - The particle to process
 * @returns the oscillation speed
 */
function getOscillationSpeed(particle: RibbonParticle): number {
  return particle.ribbonOscillationSpeed ?? defaultOscillationSpeed;
}

/**
 *
 * @param particle - The particle to process
 * @returns the oscillation distance
 */
function getOscillationDistance(particle: RibbonParticle): number {
  return particle.ribbonOscillationDistance ?? defaultOscillationDistance;
}

/**
 *
 * @param particle - The particle to process
 * @returns the ribbon head
 */
function getHead(particle: RibbonParticle): Vector {
  particle.ribbonHead ??= Vector.create(
    particle.position.x,
    particle.position.y,
  );

  return particle.ribbonHead;
}

/**
 *
 * @param particle - The particle to process
 * @returns the previous ribbon head
 */
function getPreviousHead(particle: RibbonParticle): Vector {
  particle.ribbonPreviousHead ??= Vector.create(
    particle.position.x,
    particle.position.y,
  );

  return particle.ribbonPreviousHead;
}

/**
 *
 * @param particle - The particle to process
 */
export function createRibbonState(particle: RibbonParticle): void {
  const shapeData = particle.shapeData,
    countConfig = shapeData?.count ?? defaultPointCount,
    count = Math.max(
      minPointCount,
      Math.round(
        getRangeValue(countConfig, particle.container.engine.getRandomFn()),
      ),
    ),
    particleDist = getRangeValue(
      shapeData?.particleDist ?? defaultParticleDist,
      particle.container.engine.getRandomFn(),
    ),
    mass = getRangeValue(
      shapeData?.mass ?? defaultMass,
      particle.container.engine.getRandomFn(),
    ),
    drag = getRangeValue(
      shapeData?.drag ?? defaultDrag,
      particle.container.engine.getRandomFn(),
    ),
    velocityInherit = getRangeValue(
      shapeData?.velocityInherit ?? defaultVelocityInherit,
      particle.container.engine.getRandomFn(),
    ),
    oscillationSpeed = getRangeValue(
      shapeData?.oscillationSpeed ?? defaultOscillationSpeed,
      particle.container.engine.getRandomFn(),
    ),
    oscillationDistance = getRangeValue(
      shapeData?.oscillationDistance ?? defaultOscillationDistance,
      particle.container.engine.getRandomFn(),
    ),
    angle = getRangeValue(
      shapeData?.angle ?? defaultAngle,
      particle.container.engine.getRandomFn(),
    ),
    angleRad = (Math.PI / degrees) * angle,
    head = Vector.create(particle.position.x, particle.position.y),
    bounds = particle.ribbonBounds;

  if (!bounds) {
    return;
  }

  particle.ribbonCountConfig = countConfig;
  particle.ribbonPointsCount = count;
  particle.ribbonParticleDist = particleDist;
  particle.ribbonMass = mass;
  particle.ribbonDrag = drag;
  particle.ribbonVelocityInherit = velocityInherit;
  particle.ribbonOscillationSpeed = oscillationSpeed;
  particle.ribbonOscillationDistance = oscillationDistance;
  particle.ribbonTime =
    particle.container.engine.getRandom() * randomTimeFactor;
  particle.ribbonOffsets = Vector.create(
    Math.cos(angleRad),
    Math.sin(angleRad),
  );
  particle.ribbonHead = head;
  particle.ribbonPreviousHead = Vector.create(head.x, head.y);
  particle.ribbonPreviousPosition = Vector.create(
    particle.position.x,
    particle.position.y,
  );

  const trailAngle = particle.velocity.angle + Math.PI,
    noiseScale = particleDist * half;

  particle.ribbonPoints = new Array(count);

  for (let i = noPoint; i < count; i++) {
    const offset = i * particleDist,
      perpNoise = (particle.container.engine.getRandom() - half) * noiseScale,
      perpAngle = trailAngle + Math.PI * half;

    particle.ribbonPoints[i] = {
      force: Vector.origin,
      position: Vector.create(
        head.x +
          Math.cos(trailAngle) * offset +
          Math.cos(perpAngle) * perpNoise,
        head.y +
          Math.sin(trailAngle) * offset +
          Math.sin(perpAngle) * perpNoise,
      ),
      velocity: Vector.origin,
    };
  }
}

/**
 *
 * @param particle - The particle to process
 */
function resetRibbonState(particle: RibbonParticle): void {
  const points = particle.ribbonPoints,
    bounds = particle.ribbonBounds,
    width = bounds?.x ?? noDistance,
    height = bounds?.y ?? noDistance,
    position = Vector.create(
      particle.container.engine.getRandom() * width,
      -particle.container.engine.getRandom() * height,
    );

  if (!bounds) {
    return;
  }

  if (!points?.length) {
    createRibbonState(particle);

    return;
  }

  particle.position.x = position.x;
  particle.position.y = position.y;
  particle.ribbonHead = Vector.create(position.x, position.y);
  particle.ribbonPreviousHead = Vector.create(position.x, position.y);
  particle.ribbonPreviousPosition = Vector.create(position.x, position.y);
  particle.ribbonTime =
    particle.container.engine.getRandom() * randomTimeFactor;

  for (let i = noPoint; i < points.length; i++) {
    const point = points[i];

    if (!point) {
      continue;
    }

    point.position = Vector.create(
      position.x,
      position.y - i * getParticleDist(particle),
    );
    point.force = Vector.origin;
    point.velocity = Vector.origin;
  }
}

/**
 *
 * @param particle - The particle to process
 * @param index - The index
 * @param force - The force
 */
function addPointForce(
  particle: RibbonParticle,
  index: number,
  force: Vector,
): void {
  const point = particle.ribbonPoints?.[index];

  if (!point) {
    return;
  }

  point.force.addTo(force);
}

/**
 *
 * @param particle - The particle to process
 * @param index - The index
 * @param dt - The dt
 */
function integratePoint(
  particle: RibbonParticle,
  index: number,
  dt: number,
): void {
  const point = particle.ribbonPoints?.[index];

  if (!point) {
    return;
  }

  const mass = getMass(particle),
    drag = getDrag(particle),
    totalForce = Vector.create(point.force.x, point.force.y),
    speed = point.velocity.length,
    dragVelocity = Vector.create(point.velocity.x, point.velocity.y);

  dragVelocity.multTo(drag * mass * speed);
  totalForce.subFrom(dragVelocity);

  const acceleration = totalForce.div(mass);

  point.position.addTo(point.velocity.mult(dt));
  point.velocity.addTo(acceleration.mult(dt));
  point.force = Vector.origin;
}

/**
 *
 * @param data - The data to handle
 */
export function updateRibbon(data: IShapeDrawData<RibbonParticle>): void {
  const { particle, delta } = data,
    points = particle.ribbonPoints,
    offsets = particle.ribbonOffsets,
    bounds = particle.ribbonBounds;

  if (!points?.length || !offsets || !bounds) {
    return;
  }

  const dt = Math.min(
      fixedDuration,
      Math.max(delta.value / millisecondsToSeconds, minDelta),
    ),
    head = getHead(particle),
    previousHead = getPreviousHead(particle),
    velocityInherit = getVelocityInherit(particle),
    followsParticleMotion = particle.options.move.enable,
    oscillationSpeed = getOscillationSpeed(particle);

  particle.ribbonTime =
    (particle.ribbonTime ?? noPoint) + dt * oscillationSpeed;

  if (followsParticleMotion) {
    const oscillationDistance = getOscillationDistance(particle),
      oscillationOffset = oscillationSpeed
        ? (Math.cos(particle.ribbonTime) * oscillationDistance) /
          oscillationSpeed
        : noDistance;

    head.x = particle.position.x + oscillationOffset;
    head.y = particle.position.y;
  } else {
    head.x +=
      Math.cos(particle.ribbonTime) * getOscillationDistance(particle) * dt;
  }

  if (particle.justWarped) {
    const trailAngle = particle.velocity.angle + Math.PI,
      dist = getParticleDist(particle),
      firstPointObj = points[noPoint];

    if (firstPointObj) {
      firstPointObj.position = Vector.create(head.x, head.y);
      firstPointObj.velocity = Vector.origin;
      firstPointObj.force = Vector.origin;
    }

    for (let i = firstPoint; i < points.length; i++) {
      const point = points[i];

      if (!point) {
        continue;
      }

      const offset = i * dist;

      point.position = Vector.create(
        head.x + Math.cos(trailAngle) * offset,
        head.y + Math.sin(trailAngle) * offset,
      );
      point.velocity = Vector.origin;
      point.force = Vector.origin;
    }
  }

  const particleDist = getParticleDist(particle);

  if (!Number.isFinite(head.x) || !Number.isFinite(head.y)) {
    resetRibbonState(particle);

    return;
  }

  const first = points[noPoint];

  if (!first) {
    return;
  }

  first.position = Vector.create(head.x, head.y);

  const dX = previousHead.x - head.x,
    dY = previousHead.y - head.y,
    movement = Math.sqrt(dX * dX + dY * dY),
    velocityFactor = Math.min(
      (movement / dt) * velocityInherit,
      maxVelocityInherit,
    );

  particle.ribbonPreviousHead = Vector.create(head.x, head.y);
  particle.ribbonPreviousPosition = Vector.create(
    particle.position.x,
    particle.position.y,
  );

  for (let i = firstPoint; i < points.length; i++) {
    const point = points[i],
      previousPoint = points[i - firstPoint];

    if (!point || !previousPoint) {
      continue;
    }

    const direction = Vector.create(previousPoint.position.sub(point.position));

    direction.normalize();
    direction.multTo(velocityFactor);

    addPointForce(particle, i, direction);
  }

  for (let i = firstPoint; i < points.length; i++) {
    integratePoint(particle, i, dt);
  }

  for (let i = firstPoint; i < points.length; i++) {
    const point = points[i],
      previousPoint = points[i - firstPoint];

    if (!point || !previousPoint) {
      continue;
    }

    const normalized = point.position.sub(previousPoint.position).copy();

    normalized.normalize();
    normalized.multTo(particleDist);
    point.position = Vector.create(previousPoint.position.add(normalized));

    if (
      !Number.isFinite(point.position.x) ||
      !Number.isFinite(point.position.y) ||
      !Number.isFinite(point.velocity.x) ||
      !Number.isFinite(point.velocity.y)
    ) {
      resetRibbonState(particle);

      return;
    }
  }
}

/**
 *
 * @param x1 - The x1
 * @param y1 - The y1
 * @param x2 - The x2
 * @param y2 - The y2
 * @param x3 - The x3
 * @param y3 - The y3
 * @returns the segment side
 */
function getSegmentSide(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
): number {
  return (x1 - x2) * (y3 - y2) - (y1 - y2) * (x3 - x2);
}

/**
 *
 * @param a - The alpha component
 * @param b - The blue component
 * @returns the midpoint
 */
function getMidpoint(a: Vector, b: Vector): Vector {
  return Vector.create((a.x + b.x) * half, (a.y + b.y) * half);
}

/**
 *
 * @param context - The rendering context
 * @param drawData - The drawData
 */
function drawPolygonSegment(
  context: OffscreenCanvasRenderingContext2D,
  drawData: IRibbonDrawData,
): void {
  context.beginPath();
  context.moveTo(drawData.a.x, drawData.a.y);
  context.lineTo(drawData.b.x, drawData.b.y);
  context.lineTo(drawData.c.x, drawData.c.y);

  if (drawData.d) {
    context.lineTo(drawData.d.x, drawData.d.y);
  }

  context.closePath();

  if (drawData.stroke) {
    context.stroke();
  }

  if (drawData.fill) {
    context.fill();
  }
}

/**
 *
 * @param hasStroke - Whether the ribbon has a stroke.
 * @param frontFill - The front fill style.
 * @param frontStroke - The front stroke style.
 * @param shapeData - The ribbon shape options.
 * @param particle - The particle being drawn.
 * @param hdr - Whether HDR output is active.
 * @param peakNits - The HDR peak brightness.
 * @param mode - The HDR rendering mode.
 */
function resolveBackFill(
  hasStroke: boolean,
  frontFill: string,
  frontStroke: string,
  shapeData: RibbonParticle["shapeData"],
  particle: RibbonParticle,
  hdr: boolean,
  peakNits?: number,
  mode?: HdrMode,
): string {
  let backFill = hasStroke ? frontStroke : frontFill;

  if (shapeData?.backColor) {
    backFill = shapeData.backColor;
  } else if (shapeData?.darken?.enable) {
    const frontHsl = getOklchFromAnimation(particle.fillColor);

    if (frontHsl) {
      const altered = alterOklch(
        frontHsl,
        AlterType.darken,
        getRangeValue(
          shapeData.darken.value,
          particle.container.engine.getRandomFn(),
        ),
      );

      backFill = getStyleFromOklch(
        altered,
        hdr,
        undefined,
        peakNits,
        mode,
        particle.container.outputColorSpace,
      );
    }
  } else if (shapeData?.enlighten?.enable) {
    const frontHsl = getOklchFromAnimation(particle.fillColor);

    if (frontHsl) {
      const altered = alterOklch(
        frontHsl,
        AlterType.enlighten,
        getRangeValue(
          shapeData.enlighten.value,
          particle.container.engine.getRandomFn(),
        ),
      );

      backFill = getStyleFromOklch(
        altered,
        hdr,
        undefined,
        peakNits,
        mode,
        particle.container.outputColorSpace,
      );
    }
  }

  return backFill;
}

/**
 *
 * @param context - The rendering context.
 * @param currentBase - The current base point.
 * @param nextBase - The next base point.
 * @param currentSide - The current side point.
 * @param nextSide - The next side point.
 * @param isFirst - Whether this is the first segment.
 * @param isLast - Whether this is the final segment.
 * @param hasFill - Whether to fill the segment.
 * @param hasStroke - Whether to stroke the segment.
 */
function drawEdgeSegments(
  context: OffscreenCanvasRenderingContext2D,
  currentBase: Vector,
  nextBase: Vector,
  currentSide: Vector,
  nextSide: Vector,
  isFirst: boolean,
  isLast: boolean,
  hasFill: boolean,
  hasStroke: boolean,
): void {
  if (isFirst) {
    drawPolygonSegment(context, {
      a: currentBase,
      b: nextBase,
      c: getMidpoint(nextBase, nextSide),
      fill: hasFill,
      stroke: hasStroke,
    });
    drawPolygonSegment(context, {
      a: nextSide,
      b: currentSide,
      c: getMidpoint(nextBase, nextSide),
      fill: hasFill,
      stroke: hasStroke,
    });
  } else if (isLast) {
    drawPolygonSegment(context, {
      a: currentBase,
      b: nextBase,
      c: getMidpoint(currentBase, currentSide),
      fill: hasFill,
      stroke: hasStroke,
    });
    drawPolygonSegment(context, {
      a: nextSide,
      b: currentSide,
      c: getMidpoint(currentBase, currentSide),
      fill: hasFill,
      stroke: hasStroke,
    });
  } else {
    drawPolygonSegment(context, {
      a: currentBase,
      b: nextBase,
      c: nextSide,
      d: currentSide,
      fill: hasFill,
      stroke: hasStroke,
    });
  }
}

/**
 *
 * @param data - The data to handle
 * @param hdr - The HDR flag
 * @param peakNits - The peak brightness in nits
 * @param mode - The HDR mode
 */
export function drawRibbon(
  data: IShapeDrawData<RibbonParticle>,
  hdr: boolean,
  peakNits?: number,
  mode?: HdrMode,
): void {
  const { context, particle, radius } = data,
    points = particle.ribbonPoints,
    offsets = particle.ribbonOffsets,
    bounds = particle.ribbonBounds,
    hasFill = data.fill,
    hasStroke = data.stroke;

  if (
    !points ||
    !offsets ||
    !bounds ||
    points.length < minPointCount ||
    (!hasFill && !hasStroke)
  ) {
    return;
  }

  const drawOffsets = offsets.mult(radius),
    center = particle.position,
    frontFill = typeof context.fillStyle === "string" ? context.fillStyle : "",
    frontStroke =
      typeof context.strokeStyle === "string" ? context.strokeStyle : "",
    shapeData = particle.shapeData,
    backFill = resolveBackFill(
      hasStroke,
      frontFill,
      frontStroke,
      shapeData,
      particle,
      hdr,
      peakNits,
      mode,
    );

  context.lineWidth = lineWidth;
  context.lineJoin = "round";
  context.lineCap = "round";

  // ~ reusable scratch vectors, so drawing a segment does not allocate new ones every frame
  const currentOffset = Vector.origin,
    nextOffset = Vector.origin,
    currentBase = Vector.origin,
    nextBase = Vector.origin,
    currentSide = Vector.origin,
    nextSide = Vector.origin;

  for (let i = noPoint; i < points.length - firstPoint; i++) {
    const current = points[i],
      next = points[i + firstPoint];

    if (!current || !next) {
      continue;
    }

    currentOffset.setTo(current.position);
    currentOffset.addTo(drawOffsets);
    nextOffset.setTo(next.position);
    nextOffset.addTo(drawOffsets);
    currentBase.setTo(current.position);
    currentBase.subFrom(center);
    nextBase.setTo(next.position);
    nextBase.subFrom(center);
    currentSide.setTo(currentOffset);
    currentSide.subFrom(center);
    nextSide.setTo(nextOffset);
    nextSide.subFrom(center);

    const minY = Math.min(
        current.position.y,
        next.position.y,
        currentOffset.y,
        nextOffset.y,
      ),
      maxY = Math.max(
        current.position.y,
        next.position.y,
        currentOffset.y,
        nextOffset.y,
      ),
      isFront =
        getSegmentSide(
          current.position.x,
          current.position.y,
          next.position.x,
          next.position.y,
          nextOffset.x,
          nextOffset.y,
        ) < noDistance,
      segmentStyle = isFront ? frontFill : backFill;

    if (minY > bounds.y + drawOffsets.length || maxY < -drawOffsets.length) {
      continue;
    }

    context.fillStyle = segmentStyle;

    if (hasStroke) {
      context.strokeStyle = segmentStyle;
    }

    if (i === noPoint) {
      drawEdgeSegments(
        context,
        currentBase,
        nextBase,
        currentSide,
        nextSide,
        true,
        false,
        hasFill,
        hasStroke,
      );
    } else if (i === points.length - secondPoint) {
      drawEdgeSegments(
        context,
        currentBase,
        nextBase,
        currentSide,
        nextSide,
        false,
        true,
        hasFill,
        hasStroke,
      );
    } else {
      drawEdgeSegments(
        context,
        currentBase,
        nextBase,
        currentSide,
        nextSide,
        false,
        false,
        hasFill,
        hasStroke,
      );
    }
  }

  context.fillStyle = frontFill;

  if (hasStroke) {
    context.strokeStyle = frontStroke;
  }

  context.beginPath();
}
