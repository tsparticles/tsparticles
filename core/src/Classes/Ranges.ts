import type { ICoordinates } from "../Interfaces/ICoordinates.js";
import type { IDimension } from "../Interfaces/IDimension.js";
import { RangeType } from "../Enums/RangeType.js";
import { checkDistance } from "../Utils/Geometry.js";

/** Abstract base class for spatial ranges. */
export abstract class BaseRange {
  /** Range position. */
  readonly position: ICoordinates;

  /** The range type identifier. */
  readonly type: string;

  /**
   * Initializes the range position and type.
   * @param x - X coordinate of the position.
   * @param y - Y coordinate of the position.
   * @param type - The range type.
   * @internal
   */
  protected constructor(x: number, y: number, type: string) {
    this.position = { x, y };
    this.type = type;
  }

  /** Updates the internal position values. */
  protected _resetPosition(x: number, y: number): void {
    this.position.x = x;
    this.position.y = y;
  }

  /** Checks whether a point is inside this range. */
  abstract contains(point: ICoordinates): boolean;

  /** Checks whether another range intersects this range. */
  abstract intersects(range: BaseRange): boolean;
}

/** Circular spatial range. */
export class Circle extends BaseRange {
  /** Circle radius. */
  radius: number;

  /** Creates a circle range. */
  constructor(x: number, y: number, radius: number) {
    super(x, y, RangeType.circle);
    this.radius = radius;
  }

  /** Checks whether a point is inside the circle. */
  contains(point: ICoordinates): boolean {
    return checkDistance(point, this.position, this.radius);
  }

  /** Checks whether another range intersects this circle. */
  intersects(range: BaseRange): boolean {
    const pos1 = this.position,
      pos2 = range.position,
      r = this.radius,
      dx = pos2.x - pos1.x,
      dy = pos2.y - pos1.y;

    if (
      range instanceof Circle ||
      range.type === (RangeType.circle as string)
    ) {
      const circleRange = range as Circle,
        rSum = r + circleRange.radius;

      return rSum > 0 && dx * dx + dy * dy < rSum * rSum;
    } else if (
      range instanceof Rectangle ||
      range.type === (RangeType.rectangle as string)
    ) {
      const rectRange = range as Rectangle,
        { width, height } = rectRange.size,
        nearestX = Math.max(pos2.x, Math.min(pos1.x, pos2.x + width)),
        nearestY = Math.max(pos2.y, Math.min(pos1.y, pos2.y + height)),
        distanceX = pos1.x - nearestX,
        distanceY = pos1.y - nearestY;

      return (
        r >= 0 &&
        width >= 0 &&
        height >= 0 &&
        distanceX * distanceX + distanceY * distanceY <= r * r
      );
    }

    return false;
  }

  /** Resets the circle position and radius, reusing this instance. */
  reset(x: number, y: number, radius: number): this {
    this._resetPosition(x, y);
    this.radius = radius;

    return this;
  }
}

/** Rectangular spatial range. */
export class Rectangle extends BaseRange {
  /** The rectangle size. */
  readonly size: IDimension;

  /** Creates a rectangle range. */
  constructor(x: number, y: number, width: number, height: number) {
    super(x, y, RangeType.rectangle);
    this.size = { height, width };
  }

  /** Checks whether a point is inside the rectangle. */
  contains(point: ICoordinates): boolean {
    const w = this.size.width,
      h = this.size.height,
      pos = this.position;

    return (
      point.x >= pos.x &&
      point.x <= pos.x + w &&
      point.y >= pos.y &&
      point.y <= pos.y + h
    );
  }

  /** Checks whether another range intersects the rectangle. */
  intersects(range: BaseRange): boolean {
    if (range instanceof Circle) {
      return range.intersects(this);
    }

    if (!(range instanceof Rectangle)) {
      return false;
    }

    const w = this.size.width,
      h = this.size.height,
      pos1 = this.position,
      pos2 = range.position,
      size2 = range.size,
      w2 = size2.width,
      h2 = size2.height;

    return (
      pos2.x < pos1.x + w &&
      pos2.x + w2 > pos1.x &&
      pos2.y < pos1.y + h &&
      pos2.y + h2 > pos1.y
    );
  }

  /** Resets the rectangle position and size, reusing this instance. */
  reset(x: number, y: number, width: number, height: number): this {
    this._resetPosition(x, y);
    this.size.width = width;
    this.size.height = height;

    return this;
  }
}
