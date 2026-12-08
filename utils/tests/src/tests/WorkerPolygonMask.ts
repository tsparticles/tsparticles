import { afterEach, expect, it, vi } from "vitest";
import { Path2D } from "@napi-rs/canvas";
import { PolygonMaskInstance } from "../../../../plugins/polygonMask/src/PolygonMaskInstance.js";

function createMask(path: string | string[]): PolygonMaskInstance {
  vi.stubGlobal("document", undefined);
  vi.stubGlobal("DOMParser", undefined);
  vi.stubGlobal("Path2D", Path2D);

  type MaskInputs = ConstructorParameters<typeof PolygonMaskInstance>;

  const container = {
    actualOptions: {
      polygon: {
        data: { path, size: { width: 100, height: 100 } },
        enable: true,
        move: { radius: 0 },
        scale: 1,
      },
    },
    canvas: { size: { width: 100, height: 100 } },
    dispatchEvent: vi.fn(),
    retina: { pixelRatio: 1 },
  } as unknown as MaskInputs[1];

  return new PolygonMaskInstance({} as MaskInputs[0], container);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it("keeps signed exponents and excludes pen-up distance when sampling multiple subpaths", async () => {
  const mask = createMask("M 1e-10-2 L 10-2 M 100 0 L 110 0");

  await mask.init();

  const path = mask.paths?.[0],
    drawnLength = 20,
    sampleDistance = 15,
    sampleX = 105,
    point = path?.element.getPointAtLength(sampleDistance);

  expect(mask.raw?.[0]).toEqual({ x: 1e-10, y: -2 });
  expect(path?.length).toBeCloseTo(drawnLength);
  expect(point?.x).toBeCloseTo(sampleX);
  expect(point?.y).toBe(0);
});

it("stops at a stray operand after close but accepts an explicit command", async () => {
  const malformed = createMask("M0 0 L3 0 Z 7 8 L0 4"),
    explicit = createMask("M0 0 L3 0 Z L0 4"),
    closedLength = 6,
    extendedLength = 10;

  await malformed.init();
  await explicit.init();

  expect(malformed.paths?.[0]?.length).toBe(closedLength);
  expect(explicit.paths?.[0]?.length).toBe(extendedLength);
  expect(explicit.raw?.at(-1)).toEqual({ x: 0, y: 4 });
});

it("reflects consecutive quadratic controls and discards a cubic control across a line", async () => {
  const quadratic = createMask("M0 0 Q5 10 10 0 T20 0 T30 0"),
    cubic = createMask("M0 0 C0 10 10 10 10 0 L20 0 S25 0 30 0"),
    smoothStart = 20;

  await quadratic.init();
  await cubic.init();

  expect(quadratic.raw).toContainEqual({ x: 15, y: -5 });
  expect(quadratic.raw).toContainEqual({ x: 25, y: 5 });
  expect(cubic.raw?.filter(point => point.x > smoothStart).every(point => point.y === 0)).toBe(true);
  expect(cubic.raw?.at(-1)).toEqual({ x: 30, y: 0 });
});

it("rejects unsupported arcs without publishing even an earlier valid path", async () => {
  const mask = createMask(["M0 0 L3 4", "M0 0 A5 5 0 0 1 10 0"]);

  await expect(mask.init()).rejects.toThrow("SVG arc commands require DOM polygon mask rendering");
  expect(mask.paths).toBeUndefined();
  expect(mask.raw).toBeUndefined();
});
