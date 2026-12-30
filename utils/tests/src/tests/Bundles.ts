/* eslint-disable */
import { type Container, createEngine } from "@tsparticles/engine";
import { describe, expect, it } from "vitest";
import { TestWindow } from "../Fixture/Window.js";
import { createCustomCanvas } from "../Fixture/CustomCanvas.js";
import { initPjs } from "@tsparticles/pjs";
import { loadAll } from "@tsparticles/all";
import { loadBasic } from "@tsparticles/basic";
import { loadSlim } from "@tsparticles/slim";

const engine = createEngine();

const bundleOptions = {
  fullScreen: {
    enable: false,
  },
  particles: {
    number: {
      value: 5,
    },
  },
};

describe("Bundles sweep", async () => {
  globalThis.window = TestWindow;

  it("registers basic, slim, all and pjs bundles, then loads containers", async () => {
    await loadBasic(engine);
    await loadSlim(engine);
    await loadAll(engine);
    const compatibility = await initPjs(engine);
    expect(compatibility.particlesJS).toBeDefined();
    expect(compatibility.pJSDom).toBe(engine.items);

    const boot = (await engine.load({
      id: "bundles-boot",
      options: {},
      autoPlay: false,
      element: createCustomCanvas(100, 100) as unknown as HTMLCanvasElement,
    })) as Container | undefined;

    boot?.destroy(false);

    for (const prefix of ["basic", "slim", "all"]) {
      const container = (await engine.load({
        id: `bundle-${prefix}`,
        options: bundleOptions,
        autoPlay: false,
        element: createCustomCanvas(800, 600) as unknown as HTMLCanvasElement,
      })) as Container | undefined;

      expect(container, `bundle ${prefix} did not load`).to.not.be.undefined;
      expect(container?.particles.count, `bundle ${prefix} created no particles`).to.equal(5);

      container?.destroy(false);
    }

    expect(globalThis.particlesJS).to.be.undefined;
    expect(globalThis.pJSDom).to.be.undefined;
    expect(globalThis.Particles).to.be.undefined;
    expect(compatibility.Particles.init).toBeTypeOf("function");
  }, 180000);
});
