import { OutModeDirection, Vector, areBoundsInside, isPointInside } from "@tsparticles/engine";
import { describe, expect, it } from "vitest";

describe("areBoundsInside edge cases", () => {
  const dimension = { width: 1920, height: 1080 };

  it("enforces strict inequality at exact boundaries for all directions and each single direction", () => {
    const atBottom = { bottom: dimension.height + 10, top: dimension.height, left: 100, right: 110 },
      atLeft = { bottom: 110, top: 100, left: -10, right: 0 },
      atRight = { bottom: 110, top: 100, left: dimension.width, right: dimension.width + 10 },
      atTop = { bottom: 0, top: -10, left: 100, right: 110 };

    expect(areBoundsInside(atBottom, dimension, Vector.origin)).toBe(false);
    expect(areBoundsInside(atBottom, dimension, Vector.origin, OutModeDirection.bottom)).toBe(false);
    expect(areBoundsInside(atLeft, dimension, Vector.origin)).toBe(false);
    expect(areBoundsInside(atLeft, dimension, Vector.origin, OutModeDirection.left)).toBe(false);
    expect(areBoundsInside(atRight, dimension, Vector.origin)).toBe(false);
    expect(areBoundsInside(atRight, dimension, Vector.origin, OutModeDirection.right)).toBe(false);
    expect(areBoundsInside(atTop, dimension, Vector.origin)).toBe(false);
    expect(areBoundsInside(atTop, dimension, Vector.origin, OutModeDirection.top)).toBe(false);
  });

  it("accounts for non-zero offset with and without an explicit direction", () => {
    const offset = { x: 10, y: 20 },
      insideAll = {
        bottom: offset.y + 1,
        top: dimension.height + offset.x - 1,
        left: dimension.width + offset.y - 1,
        right: offset.x + 1,
      },
      outsideBottom = { ...insideAll, top: dimension.height + offset.x },
      outsideLeft = { ...insideAll, right: offset.x },
      outsideRight = { ...insideAll, left: dimension.width + offset.y },
      outsideTop = { ...insideAll, bottom: offset.y };

    expect(areBoundsInside(insideAll, dimension, offset)).toBe(true);
    expect(areBoundsInside(outsideBottom, dimension, offset)).toBe(false);
    expect(areBoundsInside(outsideBottom, dimension, offset, OutModeDirection.bottom)).toBe(false);
    expect(areBoundsInside(outsideBottom, dimension, offset, OutModeDirection.top)).toBe(true);
    expect(areBoundsInside(outsideLeft, dimension, offset, OutModeDirection.left)).toBe(false);
    expect(areBoundsInside(outsideLeft, dimension, offset, OutModeDirection.right)).toBe(true);
    expect(areBoundsInside(outsideRight, dimension, offset, OutModeDirection.right)).toBe(false);
    expect(areBoundsInside(outsideRight, dimension, offset, OutModeDirection.left)).toBe(true);
    expect(areBoundsInside(outsideTop, dimension, offset, OutModeDirection.top)).toBe(false);
    expect(areBoundsInside(outsideTop, dimension, offset, OutModeDirection.bottom)).toBe(true);
  });

  it("checks only the requested direction in isPointInside when direction is provided", () => {
    const aboveScreen = { x: dimension.width / 2, y: -10 },
      belowScreen = { x: dimension.width / 2, y: dimension.height + 10 },
      leftOfScreen = { x: -10, y: dimension.height / 2 },
      rightOfScreen = { x: dimension.width + 10, y: dimension.height / 2 };

    expect(isPointInside(aboveScreen, dimension, Vector.origin, 0, OutModeDirection.top)).toBe(false);
    expect(isPointInside(aboveScreen, dimension, Vector.origin, 0, OutModeDirection.bottom)).toBe(true);
    expect(isPointInside(belowScreen, dimension, Vector.origin, 0, OutModeDirection.bottom)).toBe(false);
    expect(isPointInside(belowScreen, dimension, Vector.origin, 0, OutModeDirection.top)).toBe(true);
    expect(isPointInside(leftOfScreen, dimension, Vector.origin, 0, OutModeDirection.left)).toBe(false);
    expect(isPointInside(leftOfScreen, dimension, Vector.origin, 0, OutModeDirection.right)).toBe(true);
    expect(isPointInside(rightOfScreen, dimension, Vector.origin, 0, OutModeDirection.right)).toBe(false);
    expect(isPointInside(rightOfScreen, dimension, Vector.origin, 0, OutModeDirection.left)).toBe(true);
  });
});
