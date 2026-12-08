/* eslint-disable */
import { drawLine, getCanvasImageData, getImageData, loadFont } from "./index.js";
import { describe, expect, it, vi } from "vitest";

function mockContext() {
  const calls: unknown[][] = [];

  return {
    calls,
    beginPath: (): void => {
      calls.push(["beginPath"]);
    },
    clearRect: (x: number, y: number, w: number, h: number): void => {
      calls.push(["clearRect", x, y, w, h]);
    },
    closePath: (): void => {
      calls.push(["closePath"]);
    },
    drawImage: (source: unknown, x: number, y: number): void => {
      calls.push(["drawImage", source, x, y]);
    },
    getImageData: (_x: number, _y: number, w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4).fill(255),
    }),
    lineTo: (x: number, y: number): void => {
      calls.push(["lineTo", x, y]);
    },
    moveTo: (x: number, y: number): void => {
      calls.push(["moveTo", x, y]);
    },
  };
}

describe("canvas-utils", () => {
  it("drawLine records a closed path", () => {
    const context = mockContext();

    drawLine(context as never, { x: 1, y: 2 }, { x: 3, y: 4 });

    expect(context.calls).to.deep.equal([["beginPath"], ["moveTo", 1, 2], ["lineTo", 3, 4], ["closePath"]]);
  });

  it("getCanvasImageData decodes pixels and clears the canvas", () => {
    const context = mockContext(),
      res = getCanvasImageData(context as never, { width: 2, height: 1 }, 4, true);

    expect(res.width).to.equal(2);
    expect(res.height).to.equal(1);
    expect(res.pixels[0]?.[0]).to.deep.equal({ r: 255, g: 255, b: 255, a: 1 });
    expect(context.calls.some(call => call[0] === "clearRect")).to.be.true;
  });

  it("requests unorm8 readback and normalizes legacy float16 pixel data", () => {
    const data = Object.assign([0.5, -0.2, 1.2, 0.5], { BYTES_PER_ELEMENT: 2 }),
      context = {
        clearRect: () => undefined,
        getContextAttributes: () => ({ colorSpace: "srgb" }),
        getImageData: (_x: number, _y: number, _width: number, _height: number, settings?: unknown) => {
          expect(settings).to.deep.equal({ pixelFormat: "rgba-unorm8" });

          return {
            colorSpace: "display-p3",
            data,
            pixelFormat: "rgba-float16",
          };
        },
      },
      result = getCanvasImageData(context as never, { width: 1, height: 1 }, 4, false);

    expect(result.colorSpace).to.equal("display-p3");
    expect(result.pixels[0]?.[0]).to.deep.equal({ r: 128, g: 0, b: 255, a: 128 / 255 });
  });

  it("resolves when the worker font set rejects a font", async () => {
    const load = vi.fn().mockRejectedValue(new Error("font unavailable"));

    vi.stubGlobal("document", undefined);
    vi.stubGlobal("fonts", { load });

    try {
      await expect(loadFont("Example", "400")).resolves.toBeUndefined();
      expect(load).toHaveBeenCalledWith("400 36px 'Example'");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("loads image data with createImageBitmap in worker environments", async () => {
    const originalImage = globalThis.Image,
      originalCreateImageBitmap = globalThis.createImageBitmap,
      originalFetch = globalThis.fetch,
      originalOffscreenCanvas = globalThis.OffscreenCanvas,
      context = mockContext(),
      bitmap = {
        width: 1,
        height: 1,
      };
    class MockOffscreenCanvas {
      width = 0;
      height = 0;

      constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
      }

      getContext(): unknown {
        return context;
      }
    }

    vi.stubGlobal("Image", undefined);
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => bitmap),
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        blob: async () => new Blob(["image"]),
      })),
    );
    vi.stubGlobal("OffscreenCanvas", MockOffscreenCanvas);

    try {
      const result = await getImageData("https://example.com/image.png", 4);

      expect(result.width).to.equal(1);
      expect(result.height).to.equal(1);
      expect(context.calls).to.include.deep.members([["drawImage", bitmap, 0, 0]]);
    } finally {
      vi.restoreAllMocks();
      vi.stubGlobal("Image", originalImage);
      vi.stubGlobal("createImageBitmap", originalCreateImageBitmap);
      vi.stubGlobal("fetch", originalFetch);
      vi.stubGlobal("OffscreenCanvas", originalOffscreenCanvas);
    }
  });
});
