import {
  Circle,
  Rectangle,
} from "../../../../engine/src/Core/Particles/Ranges.js";
import { describe, expect, it } from "vitest";

const FAR_COORDINATE = 1000,
  NEGATIVE_FAR_COORDINATE = -1000,
  NEGATIVE_TWO = -2,
  TANGENT_CIRCLE_CENTER = 5,
  OUTER_RADIUS = 5,
  RECTANGLE_OFFSET_X = 3,
  RECTANGLE_OFFSET_Y = 4,
  RECTANGLE_SIZE = 10,
  NEGATIVE_THIRTEEN = -13,
  NEGATIVE_FOURTEEN = -14,
  NEGATIVE_THREE = -3,
  TRANSLATION_OFFSET = 10_000,
  NEGATIVE_TRANSLATION_OFFSET = -10_000;

describe("spatial range intersection geometry", () => {
  it.each([
    [0, 0, 1, FAR_COORDINATE, 0, 1, 1, false],
    [0, 0, 1, 0, FAR_COORDINATE, 1, 1, false],
    [0, 0, 1, NEGATIVE_FAR_COORDINATE, 0, 1, 1, false],
    [0, 0, 1, 0, NEGATIVE_FAR_COORDINATE, 1, 1, false],
    [0, 0, 1, NEGATIVE_TWO, NEGATIVE_TWO, 1, 1, false],
    [0, 0, 1, 1, 1, 1, 1, false],
    [
      0,
      0,
      OUTER_RADIUS,
      RECTANGLE_OFFSET_X,
      RECTANGLE_OFFSET_Y,
      RECTANGLE_SIZE,
      RECTANGLE_SIZE,
      true,
    ],
    [
      0,
      0,
      OUTER_RADIUS,
      NEGATIVE_THIRTEEN,
      NEGATIVE_FOURTEEN,
      RECTANGLE_SIZE,
      RECTANGLE_SIZE,
      true,
    ],
    [0, 0, 1, 1, 0, 2, 2, true],
    [0, 0, 1, NEGATIVE_THREE, 0, 2, 2, true],
    [0, 0, 1, 0, 1, 2, 2, true],
    [0, 0, 1, 0, NEGATIVE_THREE, 2, 2, true],
    [
      TANGENT_CIRCLE_CENTER,
      TANGENT_CIRCLE_CENTER,
      1,
      0,
      0,
      RECTANGLE_SIZE,
      RECTANGLE_SIZE,
      true,
    ],
    [0, 0, RECTANGLE_SIZE, 1, 1, 2, 2, true],
    [0, 0, 0, 0, 0, 0, 0, true],
    [0, 0, 1, 1, 0, 0, 0, true],
    [0, 0, 1, 2, 0, 0, 0, false],
    [0, 0, -1, 0, 0, 1, 1, false],
    [0, 0, 1, 0, 0, -1, 1, false],
    [0, 0, 1, 0, 0, 1, -1, false],
  ] as const)(
    "circle (%s,%s,r=%s) and rectangle (%s,%s,%s,%s) intersect: %s",
    (x, y, radius, rectX, rectY, width, height, expected) => {
      const circle = new Circle(x, y, radius),
        rectangle = new Rectangle(rectX, rectY, width, height);

      expect(circle.intersects(rectangle)).toBe(expected);
      expect(rectangle.intersects(circle)).toBe(expected);
    },
  );

  it("is translation invariant for separated and tangent shapes", () => {
    for (const offset of [NEGATIVE_TRANSLATION_OFFSET, 0, TRANSLATION_OFFSET]) {
      const circle = new Circle(offset, offset, OUTER_RADIUS),
        tangent = new Rectangle(
          offset + RECTANGLE_OFFSET_X,
          offset + RECTANGLE_OFFSET_Y,
          1,
          1,
        ),
        outside = new Rectangle(
          offset + RECTANGLE_OFFSET_Y,
          offset + RECTANGLE_OFFSET_Y,
          1,
          1,
        );

      expect(circle.intersects(tangent)).toBe(true);
      expect(circle.intersects(outside)).toBe(false);
    }
  });

  it("retains strict overlap for circle/circle and rectangle/rectangle", () => {
    expect(new Circle(0, 0, 1).intersects(new Circle(2, 0, 1))).toBe(false);
    expect(new Circle(0, 0, 1).intersects(new Circle(1, 0, 1))).toBe(true);
    expect(
      new Rectangle(0, 0, 1, 1).intersects(new Rectangle(1, 0, 1, 1)),
    ).toBe(false);
    expect(
      new Rectangle(0, 0, 2, 2).intersects(new Rectangle(1, 0, 1, 1)),
    ).toBe(true);
  });
});
