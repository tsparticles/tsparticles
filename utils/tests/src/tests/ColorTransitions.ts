/* eslint-disable @typescript-eslint/no-magic-numbers */
import {
  AlterType,
  type Container,
  type ISourceOptions,
  type Particle,
  type RecursivePartial,
  createEngine,
  getLinkColor,
  getOklchStyle,
  mixOklch,
  rangeColorToOklch,
} from "@tsparticles/engine";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  applyProgressOffset,
  getLifeProgress,
  interpolateStops,
} from "../../../../updaters/colorTransitions/src/Utils.js";
import { Bubble } from "../../../../interactions/external/bubble/src/Options/Classes/Bubble.js";
import type { BubbleContainer } from "../../../../interactions/external/bubble/src/Types.js";
import { BubbleModifier } from "../../../../interactions/external/bubble/src/BubbleModifier.js";
import { Bubbler } from "../../../../interactions/external/bubble/src/Bubbler.js";
import { ColorTransitionStop } from "../../../../updaters/colorTransitions/src/Options/Classes/ColorTransitionStop.js";
import { ColorTransitions } from "../../../../updaters/colorTransitions/src/Options/Classes/ColorTransitions.js";
import { ColorTransitionsUpdater } from "../../../../updaters/colorTransitions/src/ColorTransitionsUpdater.js";
import type { ILifetimeColorTransitions } from "../../../../updaters/colorTransitions/src/Options/Interfaces/IColorTransitions.js";
import { Interactivity } from "../../../../plugins/interactivity/src/Options/Classes/Interactivity.js";
import { Life } from "../../../../updaters/life/src/Options/Classes/Life.js";
import { LifeUpdater } from "../../../../updaters/life/src/LifeUpdater.js";
import { LifetimeColorTransitions } from "../../../../updaters/colorTransitions/src/Options/Classes/LifetimeColorTransitions.js";
import { TestWindow } from "../Fixture/Window.js";
import type { ColorTransitionsParticle as TransitionParticle } from "../../../../updaters/colorTransitions/src/Types.js";
import configs from "@tsparticles/configs";
import { createCanvas } from "@napi-rs/canvas";
import { createCustomCanvas } from "../Fixture/CustomCanvas.js";
import { gradient } from "../../../../interactions/external/connect/src/Utils.js";
import { loadBasic } from "@tsparticles/basic";
import { loadColorTransitionsUpdater } from "../../../../updaters/colorTransitions/src/index.js";
import { loadColorTransitionsUpdater as loadLazyColorTransitionsUpdater } from "../../../../updaters/colorTransitions/src/index.lazy.js";
import { loadLifeUpdater } from "@tsparticles/updater-life";

type ColorTransitionsParticle = Particle & TransitionParticle;

interface ColorTransitionsFixture {
  container: Container;
  particle: ColorTransitionsParticle;
  updater: ColorTransitionsUpdater;
}

globalThis.window = TestWindow;
const tsParticles = createEngine();
let id = 0;

beforeAll(async () => {
  vi.stubGlobal("__VERSION__", tsParticles.version);
  await loadBasic(tsParticles);
  await loadColorTransitionsUpdater(tsParticles);
  await loadLifeUpdater(tsParticles);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

/**
 * Creates a real container and particle with controlled color transitions options.
 * @param lifetime - The lifetime transitions config data, always enabled.
 * @returns The container, particle, and color transitions updater.
 */
async function fixture(lifetime: RecursivePartial<ILifetimeColorTransitions>): Promise<ColorTransitionsFixture> {
  const container = await tsParticles.load({
    id: `color-transitions-${id++}`,
    element: createCustomCanvas(800, 200) as unknown as HTMLCanvasElement,
    options: { autoPlay: false, particles: { number: { value: 0 } } },
  });

  if (!container) {
    throw new Error("Missing test container");
  }

  try {
    const baseParticle = container.particles.addParticle({ x: 10, y: 10 });

    if (!baseParticle) {
      throw new Error("Missing test particle");
    }

    const particle: ColorTransitionsParticle = baseParticle,
      transitions = new ColorTransitions();

    transitions.load({ lifetime: { enable: true, ...lifetime } });
    particle.options.colorTransitions = transitions;

    const updater = new ColorTransitionsUpdater(container);

    updater.init(particle);

    return { container, particle, updater };
  } catch (error) {
    container.destroy();
    throw error;
  }
}

describe("ColorTransitionsUtils", () => {
  it("returns undefined for empty stops", () => {
    expect(interpolateStops([], 0.5)).toBeUndefined();
  });

  it("returns the single stop color for any progress", () => {
    const color = { a: 0.5, c: 0.2, h: 10, l: 20 },
      stops = [{ color, offset: 0.4 }];

    expect(interpolateStops(stops, 0)).toBe(color);
    expect(interpolateStops(stops, 1)).toBe(color);
  });

  it("clamps progress before the first and after the last stop", () => {
    const first = { a: 1, c: 0.2, h: 0, l: 10 },
      last = { a: 1, c: 0.4, h: 100, l: 50 },
      stops = [
        { color: first, offset: 0.25 },
        { color: last, offset: 0.75 },
      ];

    expect(interpolateStops(stops, 0)).toBe(first);
    expect(interpolateStops(stops, 1)).toBe(last);
  });

  it("interpolates OKLCH and alpha, using the shortest hue path across zero", () => {
    const stops = [
      { color: { a: 0.25, c: 0.125, h: 350, l: 20 }, offset: 0 },
      { color: { a: 0.75, c: 0.375, h: 10, l: 80 }, offset: 1 },
    ];

    expect(interpolateStops(stops, 0.25)).toEqual({ a: 0.375, c: 0.1875, h: 355, l: 35 });
    expect(interpolateStops(stops, 0.5)).toEqual({ a: 0.5, c: 0.25, h: 0, l: 50 });
    expect(interpolateStops(stops, 0.75)).toEqual({ a: 0.625, c: 0.3125, h: 5, l: 65 });
  });

  it("preserves the chromatic stop's hue when interpolating from a neutral stop", () => {
    const stops = [
      { color: { a: 1, c: 0, h: 0, l: 100 }, offset: 0 },
      { color: { a: 1, c: 0.3, h: 325, l: 60 }, offset: 1 },
    ];

    expect(interpolateStops(stops, 0.5)).toEqual({ a: 1, c: 0.15, h: 325, l: 80 });
  });

  it("handles zero-width stop spans without dividing by zero", () => {
    const stops = [
      { color: { a: 1, c: 0, h: 0, l: 0 }, offset: 0.5 },
      { color: { a: 1, c: 0.2, h: 100, l: 50 }, offset: 0.5 },
    ];

    expect(interpolateStops(stops, 0.5)).toBe(stops[0]?.color);
  });

  it("writes into the provided output object when interpolating", () => {
    const stops = [
        { color: { a: 0.5, c: 0.125, h: 0, l: 10 }, offset: 0 },
        { color: { a: 1, c: 0.375, h: 100, l: 50 }, offset: 1 },
      ],
      out = { a: 0, c: 0, h: 0, l: 0 },
      result = interpolateStops(stops, 0.5, out);

    expect(result).toBe(out);
    expect(result).toEqual({ a: 0.75, c: 0.25, h: 50, l: 30 });
  });

  it("reads life progress only for finite durations", () => {
    expect(getLifeProgress(undefined)).toBeUndefined();
    expect(getLifeProgress({ duration: -1, time: 10 })).toBeUndefined();
    expect(getLifeProgress({ duration: 0, time: 10 })).toBeUndefined();
    expect(getLifeProgress({ duration: Infinity, time: 10 })).toBeUndefined();
    expect(getLifeProgress({ duration: 1000, time: 250 })).toBe(0.25);
    expect(getLifeProgress({ duration: 1000, time: 2000 })).toBe(1);
  });

  it("reads the custom duration instead of the life duration", () => {
    expect(getLifeProgress({ duration: 2000, time: 250 }, 500)).toBe(0.5);
    expect(getLifeProgress({ duration: 2000, time: 1000 }, 500)).toBe(1);
    expect(getLifeProgress({ duration: 2000, time: 10 }, 0)).toBeUndefined();
    expect(getLifeProgress({ duration: 2000, time: 10 }, Infinity)).toBeUndefined();
  });

  it("needs a finite advancing life clock even with a custom duration", () => {
    // -1 is the life updater infinite duration: its clock never advances, so no transition can run.
    expect(getLifeProgress({ duration: -1, time: 0 }, 500)).toBeUndefined();
    expect(getLifeProgress({ duration: 0, time: 0 }, 500)).toBeUndefined();
    expect(getLifeProgress({ duration: Infinity, time: 0 }, 500)).toBeUndefined();
  });

  it("applies the per-particle offset with wrap-around", () => {
    expect(applyProgressOffset(0.25, 0)).toBe(0.25);
    expect(applyProgressOffset(1, 0)).toBe(1);
    expect(applyProgressOffset(0.75, 0.5)).toBeCloseTo(0.25, 5);
    expect(applyProgressOffset(1, 0.5)).toBeCloseTo(0.5, 5);
  });
});

describe("LifetimeColorTransitions options", () => {
  it("accepts finite stop offsets from zero through one and ignores invalid offsets", () => {
    const warning = vi.fn(),
      stop = new ColorTransitionStop(warning);

    try {
      stop.load({ offset: 0 });
      expect(stop.offset).toBe(0);

      stop.load({ offset: 1 });
      expect(stop.offset).toBe(1);

      for (const offset of [-0.1, 1.1, Number.NaN, Number.POSITIVE_INFINITY]) {
        stop.load({ offset });
        expect(stop.offset).toBe(1);
      }

      expect(warning).toHaveBeenCalledTimes(4);
      expect(warning).toHaveBeenCalledWith(expect.stringContaining("Expected a finite number between 0 and 1"));
    } finally {
      warning.mockClear();
    }
  });

  it("ignores a null stops list instead of crashing", () => {
    const lifetime = new LifetimeColorTransitions();

    expect(() => {
      lifetime.load({ enable: true, stops: null } as never);
    }).to.not.throw();
    expect(lifetime.enable).toBe(true);
    expect(lifetime.stops).toEqual([]);
  });

  it("ignores null channel stops instead of crashing", () => {
    const lifetime = new LifetimeColorTransitions();

    lifetime.load({ enable: true, fill: { stops: null }, stroke: { stops: null } } as never);
    expect(lifetime.fill?.stops).toEqual([]);
    expect(lifetime.stroke?.stops).toEqual([]);
  });

  it("preserves channel stops across layered loads and clears them explicitly", () => {
    const lifetime = new LifetimeColorTransitions();

    lifetime.load({ enable: true, fill: { stops: [{ offset: 0, value: "#ff0000" }] } });
    expect(lifetime.fill?.stops.length).toBe(1);

    // A layered load that omits the channel stops must not erase them.
    lifetime.load({ fill: {} });
    expect(lifetime.fill?.stops.length).toBe(1);

    // An explicit null or empty list clears the channel stops, restoring the shared fallback.
    lifetime.load({ fill: { stops: null } } as never);
    expect(lifetime.fill?.stops).toEqual([]);

    lifetime.load({ fill: { stops: [{ offset: 1, value: "#00ff00" }] } });
    expect(lifetime.fill?.stops.length).toBe(1);

    lifetime.load({ fill: { stops: [] } });
    expect(lifetime.fill?.stops).toEqual([]);
  });

  it("loads the custom duration and per-channel stops", () => {
    const lifetime = new LifetimeColorTransitions();

    lifetime.load({
      duration: 500,
      enable: true,
      fill: { stops: [{ offset: 0, value: "#ff0000" }] },
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    expect(lifetime.duration).toBe(500);
    expect(lifetime.stops.length).toBe(2);
    expect(lifetime.fill?.stops.length).toBe(1);
    expect(lifetime.stroke).toBeUndefined();
  });
});

describe("ColorTransitionsUpdater", () => {
  it("creates no state when the options are missing or disabled", async () => {
    const { container, particle, updater } = await fixture({ stops: [{ offset: 0, value: "#ff0000" }] });

    try {
      particle.options.colorTransitions = undefined;
      particle.colorTransitions = undefined;
      updater.init(particle);
      expect(particle.colorTransitions).toBeUndefined();

      const disabled = new ColorTransitions();

      disabled.load({ lifetime: { enable: false, stops: [{ offset: 0, value: "#ff0000" }] } });
      particle.options.colorTransitions = disabled;
      updater.init(particle);
      expect(particle.colorTransitions).toBeUndefined();
    } finally {
      container.destroy();
    }
  });

  it("uses a one-second standalone clock when the particle has no finite lifetime", async () => {
    const { container, particle, updater } = await fixture({
      stops: [
        { offset: 0, value: "oklch(80% 0.2 100)" },
        { offset: 1, value: "oklch(0% 0 0)" },
      ],
    });

    try {
      expect(particle).toHaveProperty("colorTransitions.lifetime.enable", true);

      updater.update(particle, { factor: 1, value: 500 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0.1, h: 100, l: 40 });
      expect(particle.colorTransitions?.lifetime.stroke?.current).toEqual({ a: 1, c: 0.1, h: 100, l: 40 });
    } finally {
      container.destroy();
    }
  });

  it("preserves wide-gamut chroma and alpha from configured OKLCH stops", async () => {
    const { container, particle, updater } = await fixture({
      stops: [
        { offset: 0, value: "oklch(50% 0.4 350 / 25%)" },
        { offset: 1, value: "oklch(70% 0.4 10 / 75%)" },
      ],
    });

    try {
      updater.update(particle, { factor: 1, value: 500 });

      expect(particle.getFillColor()).toEqual({ a: 0.5, c: 0.4, h: 0, l: 60 });
      expect(particle.getStrokeColor()).toEqual(particle.getFillColor());
    } finally {
      container.destroy();
    }
  });

  it("transitions both fill and stroke colors over the particle lifetime", async () => {
    const { container, particle, updater } = await fixture({
      stops: [
        { offset: 0, value: "oklch(80% 0.2 100)" },
        { offset: 1, value: "oklch(0% 0 0)" },
      ],
    });

    try {
      particle.life = { duration: 1000, time: 0 };
      updater.update(particle, { factor: 1, value: 16.66 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0.2, h: 100, l: 80 });
      expect(particle.colorTransitions?.lifetime.stroke?.current).toEqual({ a: 1, c: 0.2, h: 100, l: 80 });
      expect(updater.isEnabled(particle)).toBe(true);

      particle.life = { duration: 1000, time: 500 };
      updater.update(particle, { factor: 1, value: 16.66 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0.1, h: 100, l: 40 });
      expect(particle.colorTransitions?.lifetime.stroke?.current).toEqual({ a: 1, c: 0.1, h: 100, l: 40 });

      particle.life = { duration: 1000, time: 1000 };
      updater.update(particle, { factor: 1, value: 16.66 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 0 });

      expect(particle.getFillColor()).toBe(particle.colorTransitions?.lifetime.fill?.current);
      expect(particle.getStrokeColor()).toBe(particle.colorTransitions?.lifetime.stroke?.current);
    } finally {
      container.destroy();
    }
  });

  it("transitions only the stroke channel when only stroke stops are configured", async () => {
    const { container, particle, updater } = await fixture({
      stroke: {
        stops: [
          { offset: 0, value: "oklch(0% 0 0)" },
          { offset: 1, value: "oklch(100% 0 0)" },
        ],
      },
    });

    try {
      expect(particle.colorTransitions?.lifetime.fill).toBeUndefined();
      expect(particle.colorTransitions?.lifetime.stroke?.stops.length).toBe(2);

      particle.life = { duration: 1000, time: 500 };
      updater.update(particle, { factor: 1, value: 16.66 });

      expect(particle.getModifier("colorTransitions")?.fillColor).toBeUndefined();
      expect(particle.getStrokeColor()).toEqual({ a: 1, c: 0, h: 0, l: 50 });
    } finally {
      container.destroy();
    }
  });

  it("uses per-channel stops over the shared stops", async () => {
    const { container, particle, updater } = await fixture({
      fill: {
        stops: [
          { offset: 0, value: "#ff0000" },
          { offset: 1, value: "#0000ff" },
        ],
      },
      stops: [
        { offset: 0, value: "oklch(100% 0 0)" },
        { offset: 1, value: "oklch(0% 0 0)" },
      ],
    });

    try {
      expect(particle.colorTransitions?.lifetime.fill?.stops[0]?.color).toEqual(
        rangeColorToOklch(tsParticles.pluginManager, "#ff0000"),
      );
      expect(particle.colorTransitions?.lifetime.stroke?.stops[0]?.color).toEqual({ a: 1, c: 0, h: 0, l: 100 });

      particle.life = { duration: 1000, time: 500 };
      updater.update(particle, { factor: 1, value: 16.66 });

      expect(particle.getFillColor()).toBe(particle.colorTransitions?.lifetime.fill?.current);
      expect(particle.getStrokeColor()).toBe(particle.colorTransitions?.lifetime.stroke?.current);
    } finally {
      container.destroy();
    }
  });

  it("uses the custom duration instead of the life duration", async () => {
    const { container, particle, updater } = await fixture({
      duration: 0.5,
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      // The options duration is in seconds; the particle state runs on the life clock milliseconds.
      expect(particle.colorTransitions?.lifetime.duration).toBe(500);

      particle.life = { duration: 2000, time: 250 };
      updater.update(particle, { factor: 1, value: 16.66 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 50 });

      particle.life = { duration: 2000, time: 1000 };
      updater.update(particle, { factor: 1, value: 16.66 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 100 });
    } finally {
      container.destroy();
    }
  });

  it("follows the real life updater clock", async () => {
    const { container, particle, updater } = await fixture({
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      const life = new Life();

      life.count = 1;
      life.duration.sync = true;
      life.duration.value = 1;
      life.delay.sync = true;
      life.delay.value = 0;
      particle.options.life = life;

      const lifeUpdater = new LifeUpdater(container);

      lifeUpdater.init(particle);
      expect(particle.spawning).toBe(false);
      expect(particle.life?.duration).toBe(1000);

      lifeUpdater.update(particle, { factor: 1, value: 250 });
      updater.update(particle, { factor: 1, value: 250 });
      expect(particle.life?.time).toBe(250);
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 25 });

      lifeUpdater.update(particle, { factor: 1, value: 250 });
      updater.update(particle, { factor: 1, value: 250 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 50 });
    } finally {
      container.destroy();
    }
  });

  it("uses the updated life clock when the transition updater runs first", async () => {
    const { container, particle, updater } = await fixture({
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      const life = new Life();

      life.count = 1;
      life.duration.sync = true;
      life.duration.value = 1;
      life.delay.sync = true;
      life.delay.value = 0;
      particle.options.life = life;

      const lifeUpdater = new LifeUpdater(container);

      lifeUpdater.init(particle);
      updater.update(particle, { factor: 1, value: 250 });
      lifeUpdater.update(particle, { factor: 1, value: 250 });

      expect(particle.life?.time).toBe(250);
      expect(particle.getFillColor()).toEqual({ a: 1, c: 0, h: 0, l: 25 });
    } finally {
      container.destroy();
    }
  });

  it("uses standalone time with custom duration when the real life clock is infinite", async () => {
    const { container, particle, updater } = await fixture({
      duration: 0.5,
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      const life = new Life();

      life.count = 0;
      life.duration.sync = true;
      life.duration.value = 0;
      life.delay.sync = true;
      life.delay.value = 0;
      particle.options.life = life;

      const lifeUpdater = new LifeUpdater(container);

      lifeUpdater.init(particle);

      // The life updater converts a zero duration to its infinite marker (-1) and never advances time.
      expect(particle.life?.duration).toBe(-1);

      lifeUpdater.update(particle, { factor: 1, value: 250 });
      updater.update(particle, { factor: 1, value: 250 });
      expect(particle.life?.time).toBe(0);
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 50 });
      expect(particle.colorTransitions?.lifetime.stroke?.current).toEqual({ a: 1, c: 0, h: 0, l: 50 });
    } finally {
      container.destroy();
    }
  });

  it("resolves the shared stops once for both channels", async () => {
    const { container, particle } = await fixture({
      stops: [
        { offset: 0, value: "random" },
        { offset: 1, value: "random" },
      ],
    });

    try {
      const fill = particle.colorTransitions?.lifetime.fill,
        stroke = particle.colorTransitions?.lifetime.stroke;

      expect(fill?.stops.length).toBe(2);
      expect(fill?.stops).toBe(stroke?.stops);
    } finally {
      container.destroy();
    }
  });

  it("reuses the interpolation output object across interior frames", async () => {
    const { container, particle, updater } = await fixture({
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      particle.life = { duration: 1000, time: 250 };
      updater.update(particle, { factor: 1, value: 16.66 });

      const first = particle.colorTransitions?.lifetime.fill?.current;

      particle.life = { duration: 1000, time: 500 };
      updater.update(particle, { factor: 1, value: 16.66 });

      const second = particle.colorTransitions?.lifetime.fill?.current;

      expect(first).toBeDefined();
      expect(second).toBe(first);
      expect(second).toEqual({ a: 1, c: 0, h: 0, l: 50 });
    } finally {
      container.destroy();
    }
  });

  it("sorts unsorted stops at init", async () => {
    const { container, particle } = await fixture({
      stops: [
        { offset: 1, value: "oklch(0% 0 0)" },
        { offset: 0, value: "oklch(100% 0 0)" },
        { offset: 0.5, value: "#ff0000" },
      ],
    });

    try {
      expect(particle.colorTransitions?.lifetime.fill?.stops.map(s => s.offset)).toEqual([0, 0.5, 1]);
      expect(particle.colorTransitions?.lifetime.stroke?.stops.map(s => s.offset)).toEqual([0, 0.5, 1]);
    } finally {
      container.destroy();
    }
  });

  it("offsets the transition progress per particle when sync is disabled", async () => {
    const { container, particle, updater } = await fixture({
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
      sync: false,
    });

    try {
      const offset = particle.colorTransitions?.lifetime.offset;

      expect(offset).toBeDefined();
      expect(offset).toBeGreaterThanOrEqual(0);
      expect(offset).toBeLessThan(1);

      particle.life = { duration: 1000, time: 0 };
      updater.update(particle, { factor: 1, value: 16.66 });

      const expected = interpolateStops(particle.colorTransitions?.lifetime.fill?.stops ?? [], offset ?? 0);

      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual(expected);
    } finally {
      container.destroy();
    }
  });

  it("loads options from plain config sources", async () => {
    const { container, particle, updater } = await fixture({ stops: [{ offset: 0, value: "#ff0000" }] });

    try {
      const options = particle.options;

      options.colorTransitions = undefined;
      updater.loadOptions(options, {
        colorTransitions: {
          lifetime: {
            enable: true,
            stops: [
              { offset: 0, value: "oklch(80% 0.2 100)" },
              { offset: 1, value: "#ff0000" },
            ],
            sync: false,
          },
        },
      });

      expect(options).toHaveProperty("colorTransitions.lifetime.enable", true);
      expect(options).toHaveProperty("colorTransitions.lifetime.sync", false);
      expect(options).toHaveProperty("colorTransitions.lifetime.stops.length", 2);

      particle.colorTransitions = undefined;
      updater.init(particle);
      expect(particle).toHaveProperty("colorTransitions.lifetime.enable", true);
      expect(particle).toHaveProperty("colorTransitions.lifetime.fill.stops.length", 2);
      expect(particle).toHaveProperty("colorTransitions.lifetime.stroke.stops.length", 2);
    } finally {
      container.destroy();
    }
  });

  it("clears stale state when a pooled particle is reused without the feature", async () => {
    const container = await tsParticles.load({
      id: `color-transitions-pool-${id++}`,
      element: createCustomCanvas(800, 200) as unknown as HTMLCanvasElement,
      options: { autoPlay: false, particles: { number: { value: 0 } } },
    });

    if (!container) {
      throw new Error("Missing test container");
    }

    try {
      const firstParticle = container.particles.addParticle(
        { x: 10, y: 10 },
        {
          life: { duration: { sync: true, value: 1 } },
          colorTransitions: {
            lifetime: {
              enable: true,
              stops: [
                { offset: 0, value: "#ff0000" },
                { offset: 1, value: "oklch(0% 0 0)" },
              ],
              sync: true,
            },
          },
        },
      );

      expect(firstParticle).toBeDefined();

      if (!firstParticle) {
        throw new Error("Missing test particle");
      }

      const first = firstParticle as ColorTransitionsParticle,
        updater = container.particleUpdaters.find(u => u.constructor.name === "ColorTransitionsUpdater") as
          ColorTransitionsUpdater | undefined;

      expect(updater).toBeDefined();

      if (!updater) {
        throw new Error("Missing test updater");
      }

      expect(first.colorTransitions?.lifetime.enable).toBe(true);

      expect(first.life?.duration).toBe(1000);
      updater.update(first, { factor: 1, value: 16.66 });
      expect(first.getModifier("colorTransitions")?.fillColor).toBeDefined();

      container.particles.remove(first);

      const reusedParticle = container.particles.addParticle({ x: 20, y: 20 });

      // The pool must hand back the exact same instance.
      expect(reusedParticle).toBe(firstParticle);

      if (!reusedParticle) {
        throw new Error("Missing reused particle");
      }

      const reused = reusedParticle as ColorTransitionsParticle;

      expect(reused.options.colorTransitions).toBeUndefined();
      expect(reused.colorTransitions).toBeUndefined();
      expect(reused.life?.duration).toBe(-1);
      expect(updater.isEnabled(reused)).toBe(false);
      expect(reused.getModifier("colorTransitions")).toBeUndefined();
    } finally {
      container.destroy();
    }
  });

  it("clears stale state when reused with disabled, empty, or invalid stops", async () => {
    const { container, particle, updater } = await fixture({
      stops: [
        { offset: 0, value: "#ff0000" },
        { offset: 1, value: "oklch(0% 0 0)" },
      ],
    });

    try {
      expect(particle.colorTransitions?.lifetime.enable).toBe(true);

      const variants: (ColorTransitions | undefined)[] = [undefined],
        disabled = new ColorTransitions();

      disabled.load({ lifetime: { enable: false, stops: [{ offset: 0, value: "#ff0000" }] } });
      variants.push(disabled);

      const empty = new ColorTransitions();

      empty.load({ lifetime: { enable: true, stops: [] } });
      variants.push(empty);

      const invalid = new ColorTransitions();

      invalid.load({ lifetime: { enable: true, stops: [{ offset: 0, value: "not-a-color" }] } });
      variants.push(invalid);

      const populated = particle.options.colorTransitions;

      for (const variant of variants) {
        particle.options.colorTransitions = populated;
        updater.init(particle);
        expect(particle.colorTransitions?.lifetime.enable).toBe(true);

        particle.options.colorTransitions = variant;
        updater.init(particle);
        expect(particle.colorTransitions).toBeUndefined();
        expect(updater.isEnabled(particle)).toBe(false);
        expect(particle.getModifier("colorTransitions")).toBeUndefined();
      }
    } finally {
      container.destroy();
    }
  });

  it("reports enabled only for live, initialized particles", async () => {
    const { container, particle, updater } = await fixture({ stops: [{ offset: 0, value: "#ff0000" }] });

    try {
      expect(updater.isEnabled(particle)).toBe(true);

      particle.spawning = true;
      expect(updater.isEnabled(particle)).toBe(false);

      particle.spawning = false;
      particle.destroyed = true;
      expect(updater.isEnabled(particle)).toBe(false);
    } finally {
      container.destroy();
    }
  });
});

describe("ColorTransitions standalone integration", () => {
  it("loads lazily into a fresh engine and runs without the life updater", async () => {
    const engine = createEngine();

    await loadBasic(engine);
    await loadLazyColorTransitionsUpdater(engine);

    const container = await engine.load({
      id: `color-standalone-${id++}`,
      element: createCustomCanvas(800, 200) as unknown as HTMLCanvasElement,
      options: {
        autoPlay: false,
        particles: {
          number: { value: 0 },
          colorTransitions: {
            lifetime: {
              enable: true,
              duration: 2,
              stops: [
                { offset: 0, value: "oklch(0% 0 0)" },
                { offset: 1, value: "oklch(100% 0 0)" },
              ],
            },
          },
        },
      },
    });

    if (!container) {
      throw new Error("Missing standalone container");
    }

    try {
      const particle = container.particles.addParticle({ x: 10, y: 10 }) as ColorTransitionsParticle,
        updater = container.particleUpdaters.find(u => u.constructor.name === "ColorTransitionsUpdater");

      expect(particle.life).toBeUndefined();
      expect(container.particleUpdaters.some(u => u.constructor.name === "LifeUpdater")).toBe(false);
      expect(updater).toBeDefined();
      updater?.update(particle, { factor: 1, value: 500 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 25 });
      updater?.update(particle, { factor: 1, value: 500 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 50 });
      updater?.update(particle, { factor: 1, value: 3000 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 100 });
      expect(particle.life).toBeUndefined();
      // A custom/stale finite life object must not suppress standalone progress
      // when this engine has no life updater to advance that clock.
      particle.life = { duration: 1000, time: 0 };
      updater?.init(particle);
      updater?.update(particle, { factor: 1, value: 500 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 25 });
      expect(particle.life.time).toBe(0);
      particle.fillOpacity = 0.25;
      const bubble = new BubbleModifier();

      bubble.enabled = true;
      bubble.fillColor = { a: 1, c: 0.25, h: 142, l: 85 };
      particle.addModifier(bubble);
      expect(particle.getFillColor()).toEqual(bubble.fillColor);
    } finally {
      container.destroy();
    }
  });

  it("prefers finite life time without adding the frame delta twice", async () => {
    const { container, particle, updater } = await fixture({
      duration: 1,
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      particle.life = { duration: 2000, time: 250 };
      updater.update(particle, { factor: 1, value: 250 });
      expect(particle.colorTransitions?.lifetime.time).toBe(0);
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 25 });
      particle.life.time = 0;
      updater.update(particle, { factor: 1, value: 500 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 0 });
    } finally {
      container.destroy();
    }
  });

  it("does not advance with invalid deltas or an invalid explicit duration", async () => {
    const { container, particle, updater } = await fixture({
      duration: 1,
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      particle.life = undefined;
      for (const value of [-1, NaN, Infinity]) {
        updater.update(particle, { factor: 1, value });
      }
      expect(particle.colorTransitions?.lifetime.time).toBe(0);
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 0 });
      const state = particle.colorTransitions?.lifetime;

      if (!state) {
        throw new Error("Missing transition state");
      }
      for (const duration of [0, -1, NaN, Infinity]) {
        state.duration = duration;
        updater.update(particle, { factor: 1, value: 100 });
        expect(state.fill?.current).toBeUndefined();
      }
    } finally {
      container.destroy();
    }
  });

  it("pauses standalone progress while spawning and resets elapsed time on reinitialization", async () => {
    const { container, particle, updater } = await fixture({
      duration: 1,
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      particle.life = undefined;
      updater.update(particle, { factor: 1, value: 250 });
      expect(particle.colorTransitions?.lifetime.time).toBe(250);
      particle.spawning = true;
      updater.update(particle, { factor: 1, value: 500 });
      expect(particle.colorTransitions?.lifetime.time).toBe(250);
      particle.spawning = false;
      updater.init(particle);
      expect(particle.colorTransitions?.lifetime.time).toBe(0);
      updater.update(particle, { factor: 1, value: 100 });
      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual({ a: 1, c: 0, h: 0, l: 10 });
    } finally {
      container.destroy();
    }
  });
});

describe("ColorTransitions integration", () => {
  it.each([false, true])("renders the preset through the OKLCH pipeline with HDR requested=%s", async hdr => {
    const preset = (configs as Record<string, ISourceOptions | undefined>).colorTransitions;

    if (!preset) {
      throw new Error("Missing colorTransitions preset");
    }

    const container = await tsParticles.load({
      id: `color-transitions-draw-${id++}`,
      element: createCustomCanvas(800, 200) as unknown as HTMLCanvasElement,
      options: {
        ...preset,
        hdr,
        autoPlay: false,
        particles: { ...preset.particles, number: { value: 0 } },
      },
    });

    if (!container) {
      throw new Error("Missing test container");
    }

    const realCtx = createCanvas(800, 200).getContext("2d") as unknown as OffscreenCanvasRenderingContext2D;

    try {
      const baseParticle = container.particles.addParticle({ x: 400, y: 100 });

      if (!baseParticle) {
        throw new Error("Missing test particle");
      }

      const particle: ColorTransitionsParticle = baseParticle;

      // The preset options flow through the registered updaters: state for both channels exists
      // and the life updater built the real clock from the preset life options (5 seconds).
      expect(particle.colorTransitions?.lifetime.enable).toBe(true);
      expect(particle.colorTransitions?.lifetime.fill?.stops.length).toBe(3);
      expect(particle.colorTransitions?.lifetime.stroke?.stops.length).toBe(2);
      expect(particle.life?.duration).toBe(5000);

      const lifeUpdater = container.particleUpdaters.find(u => u.constructor.name === "LifeUpdater"),
        colorUpdater = container.particleUpdaters.find(u => u.constructor.name === "ColorTransitionsUpdater") as
          ColorTransitionsUpdater | undefined;

      if (!lifeUpdater || !colorUpdater) {
        throw new Error("Missing registered updaters");
      }

      // Advance half a life cycle through the real life updater, then run the transition update.
      lifeUpdater.update(particle, { factor: 1, value: 2500 });
      colorUpdater.update(particle, { factor: 1, value: 2500 });

      particle.fillOpacity = 0.25;
      particle.strokeOpacity = 0.5;

      // Shared stops red -> green -> blue at half life: the fill is green.
      const green = rangeColorToOklch(tsParticles.pluginManager, "#00ff00"),
        magenta = rangeColorToOklch(tsParticles.pluginManager, "#ff00ff");

      expect(particle.colorTransitions?.lifetime.fill?.current).toEqual(green);
      // Stroke override white -> magenta at half life.
      expect(particle.colorTransitions?.lifetime.stroke?.current).toMatchObject({ h: magenta?.h });

      // Draw through the real render manager into a real canvas 2d context, recording the
      // style assignments: the engine restores the context state after the draw, so the
      // transition styles can only be observed while the draw runs.
      const assigned: { fill?: string; stroke?: string } = {},
        ctx = new Proxy(realCtx, {
          get(target, property, receiver): unknown {
            const value = Reflect.get(target, property, receiver) as unknown;

            // Methods must run on the real context, not on the proxy.
            return typeof value === "function" ? (value as (...args: unknown[]) => unknown).bind(target) : value;
          },
          set(target, property, value): boolean {
            if (property === "fillStyle") {
              assigned.fill = value as string;
            } else if (property === "strokeStyle") {
              assigned.stroke = value as string;
            }

            return Reflect.set(target, property, value);
          },
        });

      container.canvas.render.setContext(ctx);

      particle.roll = {
        enable: true,
        angle: Math.PI,
        horizontal: false,
        vertical: true,
        speed: 0,
        alter: { type: AlterType.darken, value: 10 },
      };
      particle.draw({ factor: 1, value: 0 });

      const { opacity } = particle.getOpacity(),
        fillColor = particle.getFillColor(),
        strokeColor = particle.getStrokeColor();

      if (!green || !fillColor || !strokeColor) {
        throw new Error("Missing paint colors");
      }

      expect(fillColor.l).toBeCloseTo(green.l - 10);
      expect(assigned.fill).toBe(getOklchStyle(fillColor, opacity * particle.fillOpacity));
      expect(assigned.stroke).toBe(getOklchStyle(strokeColor, opacity * particle.strokeOpacity));
    } finally {
      // Restore the real context: the proxy is only needed to observe the style assignments.
      container.canvas.render.setContext(realCtx);
      container.destroy();
    }
  });
});

describe("ColorTransitions plugin combinations", () => {
  it.each(["finite", "infinite", "absent"])("composes bubble and roll with %s life", async clock => {
    const { container, particle, updater } = await fixture({
      sync: true,
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      particle.life =
        clock === "absent"
          ? undefined
          : { duration: clock === "infinite" ? -1 : 1000, time: clock === "infinite" ? 0 : 500 };
      updater.update(particle, { factor: 1, value: 500 });
      particle.fillOpacity = 0.25;
      particle.strokeOpacity = 0.5;
      expect(particle.getFillColor()).toEqual({ a: 1, c: 0, h: 0, l: 50 });

      const bubble = new BubbleModifier();

      bubble.enabled = true;
      bubble.fillColor = { a: 1, c: 0.25, h: 142, l: 85 };
      bubble.strokeColor = { a: 1, c: 0.25, h: 264, l: 50 };
      particle.addModifier(bubble);
      expect(particle.getFillColor()).toEqual(bubble.fillColor);
      expect(particle.getStrokeColor()).toEqual(bubble.strokeColor);
      particle.roll = { enable: true, angle: Math.PI, horizontal: false, vertical: true, speed: 0 };
      particle.backColor = { a: 1, c: 0.25, h: 328, l: 70 };
      expect(particle.getFillColor()).toEqual(particle.backColor);
      expect(particle.getStrokeColor()).toEqual(particle.backColor);
      bubble.enabled = false;
      particle.backColor = undefined;
      particle.roll.alter = { type: AlterType.darken, value: 10 };
      expect(particle.getFillColor()?.l).toBe(40);
      particle.roll.angle = 0;
      expect(particle.getFillColor()?.l).toBe(50);
      updater.init(particle);
      expect(particle.getModifier("bubble")).toBe(bubble);
      particle.options.colorTransitions = undefined;
      updater.init(particle);
      expect(particle.getModifier("colorTransitions")).toBeUndefined();
    } finally {
      container.destroy();
    }
  });

  it("feeds actual connect gradient and mid-link color consumers", async () => {
    const { container, particle, updater } = await fixture({
      sync: true,
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      particle.life = { duration: 1000, time: 500 };
      updater.update(particle, { factor: 1, value: 500 });
      const second = container.particles.addParticle({ x: 60, y: 10 }) as ColorTransitionsParticle;

      second.options.colorTransitions = particle.options.colorTransitions;
      updater.init(second);
      second.life = { duration: 1000, time: 1000 };
      updater.update(second, { factor: 1, value: 1000 });
      const firstColor = { a: 1, c: 0, h: 0, l: 50 },
        secondColor = { a: 1, c: 0, h: 0, l: 100 },
        mixed = mixOklch(firstColor, secondColor, particle.getRadius(), second.getRadius());

      expect(second.getFillColor()).toEqual(secondColor);
      expect(getLinkColor(particle, second, "mid")).toEqual(mixed);
      const stops: string[] = [],
        context = {
          createLinearGradient: () => ({
            addColorStop: (_offset: number, color: string) => {
              stops.push(color);
            },
          }),
        };

      gradient(container, context as never, particle, second, 1);
      expect(stops).toHaveLength(3);
      expect(stops[0]).toBe(getOklchStyle(firstColor));
      expect(stops[2]).toBe(getOklchStyle(secondColor));
      expect(stops[2]).not.toBe(stops[0]);
    } finally {
      container.destroy();
    }
  });
});

describe("ColorTransitions real Bubbler frames", () => {
  it.each([false, true])("composes hover interaction with mix=%s", async mix => {
    const { container, particle, updater } = await fixture({
      sync: true,
      stops: [
        { offset: 0, value: "oklch(0% 0 0)" },
        { offset: 1, value: "oklch(100% 0 0)" },
      ],
    });

    try {
      particle.life = { duration: -1, time: 0 };
      updater.update(particle, { factor: 1, value: 500 });
      const bubbleContainer = container as BubbleContainer,
        options = new Interactivity(),
        bubble = new Bubble();

      options.load({ events: { onHover: { enable: true, mode: "bubble" } } });
      bubble.load({ distance: 100, color: "#00ff00", mix });
      bubbleContainer.actualOptions.interactivity = options;
      bubbleContainer.actualOptions.interactivity.modes.bubble = bubble;
      container.particles.grid.insert(particle);
      const interactor = new Bubbler(bubbleContainer),
        data = { mouse: { clicking: false, inside: true, position: { x: 60, y: 10 } }, status: "pointermove" };

      interactor.init();
      interactor.interact(data, { factor: 1, value: 16 });
      const green = rangeColorToOklch(tsParticles.pluginManager, "#00ff00");

      if (!green) {
        throw new Error("Missing bubble color");
      }

      const expected = mix ? mixOklch({ a: 1, c: 0, h: 0, l: 50 }, green, 0.5, 0.5) : green;

      expect(particle.getFillColor()).toEqual(expected);
      expect(particle.getStrokeColor()).toEqual(expected);
      interactor.reset(data, particle);
      expect(particle.getFillColor()).toEqual({ a: 1, c: 0, h: 0, l: 50 });
      updater.update(particle, { factor: 1, value: 250 });
      interactor.interact(data, { factor: 1, value: 16 });
      const nextExpected = mix ? mixOklch({ a: 1, c: 0, h: 0, l: 75 }, green, 0.5, 0.5) : expected;

      expect(particle.getFillColor()).toEqual(nextExpected);
      data.status = "pointerleave";
      interactor.interact(data, { factor: 1, value: 16 });
      expect(particle.getFillColor()).toEqual({ a: 1, c: 0, h: 0, l: 75 });
    } finally {
      container.destroy();
    }
  });
});
