import {
  type BaseRange,
  Circle,
  type ICoordinates,
  type IDimension,
  Rectangle,
  originPoint,
} from "@tsparticles/core";

/**
 * Specialized Circle for Warp effect, checks for points across canvas edges
 */
export class CircleWarp extends Circle {
  readonly #canvasSize: IDimension;

  constructor(x: number, y: number, radius: number, canvasSize: IDimension) {
    super(x, y, radius);

    this.#canvasSize = canvasSize;
  }

  /**
   * Check if point is inside the range, considering canvas wrapping
   * @param point - the point to check
   * @returns true if point is inside the range, false otherwise
   */
  override contains(point: ICoordinates): boolean {
    const center = this.position,
      dx = point.x - center.x,
      dy = point.y - center.y,
      dxSq = dx * dx,
      dySq = dy * dy,
      radiusSq = this.radius * this.radius;

    if (dxSq + dySq <= radiusSq) {
      return true;
    }

    const { width, height } = this.#canvasSize,
      left = point.x - width - center.x,
      right = point.x + width - center.x,
      top = point.y - height - center.y,
      bottom = point.y + height - center.y;

    // Each axis wraps independently, including when the shortest path crosses a corner.
    return (
      Math.min(dxSq, left * left, right * right) +
        Math.min(dySq, top * top, bottom * bottom) <=
      radiusSq
    );
  }

  /**
   * Check if range intersects, considering wrap
   * @param range - the range to check (Rectangle or Circle)
   * @returns true if range intersects, false otherwise
   */
  override intersects(range: BaseRange): boolean {
    if (super.intersects(range)) {
      return true;
    }

    const { width, height } = this.#canvasSize,
      pos = range.position,
      /* Define potential shift offsets for warp checking */
      shifts = [
        { x: -width, y: 0 },
        { x: width, y: 0 },
        { x: 0, y: -height },
        { x: 0, y: height },
        { x: -width, y: -height },
        { x: width, y: height },
        { x: -width, y: height },
        { x: width, y: -height },
      ];

    /* Iterate through shifts and create proper class instances to preserve prototypes */
    for (const shift of shifts) {
      const shiftedPos = { x: pos.x + shift.x, y: pos.y + shift.y };

      let shiftedRange: Rectangle | Circle;

      if (range instanceof Circle) {
        /* Instantiate a proper Circle if range is a Circle */
        shiftedRange = new Circle(shiftedPos.x, shiftedPos.y, range.radius);
      } else if (range instanceof Rectangle) {
        /* Instantiate a proper Rectangle if range is a Rectangle */
        const rect = range;

        shiftedRange = new Rectangle(
          shiftedPos.x,
          shiftedPos.y,
          rect.size.width,
          rect.size.height,
        );
      } else {
        continue;
      }

      if (super.intersects(shiftedRange)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Queries every grid region covered by this wrapped circle.
   * @param grid - the spatial grid to query
   * @returns particles inside the wrapped circle, without duplicates
   */
  query<TParticle extends object>(grid: {
    query(range: BaseRange): TParticle[];
    queryCircle(position: ICoordinates, radius: number): TParticle[];
  }): TParticle[] {
    const { x, y } = this.position,
      { width, height } = this.#canvasSize,
      radius = this.radius,
      crossesLeft = x - radius <= originPoint.x,
      crossesRight = x + radius >= width,
      crossesTop = y - radius <= originPoint.y,
      crossesBottom = y + radius >= height;

    if (!crossesLeft && !crossesRight && !crossesTop && !crossesBottom) {
      return grid.query(this);
    }

    const xShifts = [originPoint.x],
      yShifts = [originPoint.y];

    if (crossesLeft) {
      xShifts.push(width);
    }
    if (crossesRight) {
      xShifts.push(-width);
    }
    if (crossesTop) {
      yShifts.push(height);
    }
    if (crossesBottom) {
      yShifts.push(-height);
    }

    const particles = new Set<TParticle>();

    for (const dx of xShifts) {
      for (const dy of yShifts) {
        for (const particle of grid.queryCircle(
          { x: x + dx, y: y + dy },
          radius,
        )) {
          particles.add(particle);
        }
      }
    }

    return [...particles];
  }
}
