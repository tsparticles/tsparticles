import { describe, expect, it } from "vitest";
import { LabColorManager } from "./LabColorManager.js";

describe("lab string parsing", () => {
  const manager = new LabColorManager();

  it("parses negative a and b axes", () => {
    expect(manager.parseString("lab(87.7347% -86.1827 83.1793)")).toEqual({ a: 1, r: 0, g: 255, b: 0 });
    expect(manager.parseString("lab(32.297% 79.1875 -107.8602)")).toEqual({ a: 1, r: 0, g: 0, b: 255 });
    expect(manager.parseString("lab(91.1132% -48.0875 -14.1312 / 0.5)")).toEqual({ a: 0.5, r: 0, g: 255, b: 255 });
  });

  it("still parses positive axes", () => {
    expect(manager.parseString("lab(53.2408% 80.0925 67.2032)")).toEqual({ a: 1, r: 255, g: 0, b: 0 });
  });

  it("rejects malformed numbers", () => {
    expect(manager.parseString("lab(1.2.3% 10 10)")).toBeUndefined();
    expect(manager.parseString("lab(50% - 10)")).toBeUndefined();
  });

  it("rejects malformed alpha tokens", () => {
    expect(manager.parseString("lab(50% 10 10 / .)")).toBeUndefined();
    expect(manager.parseString("lab(50% 10 10 / 0.5.5)")).toBeUndefined();
  });

  it("accepts valid alpha tokens", () => {
    expect(manager.parseString("lab(50% 10 10 / 0.8)")).toBeDefined();
    expect(manager.parseString("lab(50% 10 10 / 80%)")).toBeDefined();
    expect(manager.parseString("lab(50% 10 10 / .5)")).toBeDefined();
  });

  it("rejects a long malformed alpha token quickly", () => {
    const start = performance.now();

    expect(manager.parseString(`lab(50% 10 10 / ${"1".repeat(20000)}.)`)).toBeUndefined();
    expect(performance.now() - start).toBeLessThan(50);
  });
});
