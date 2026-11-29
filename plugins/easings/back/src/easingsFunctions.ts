/* eslint-disable @typescript-eslint/no-magic-numbers */
import type { EasingFunction } from "@tsparticles/core";

const easingsFunctions = new Map<string, EasingFunction>();

easingsFunctions.set("ease-in-back", (value) => {
  const c1 = 1.70158,
    c3 = c1 + 1;

  return c3 * value ** 3 - c1 * value ** 2;
});

easingsFunctions.set("ease-out-back", (value) => {
  const c1 = 1.70158,
    c3 = c1 + 1;

  return 1 + c3 * Math.pow(value - 1, 3) + c1 * Math.pow(value - 1, 2);
});

easingsFunctions.set("ease-in-out-back", (value) => {
  const c1 = 1.70158,
    c2 = c1 * 1.525;

  return value < 0.5
    ? ((2 * value) ** 2 * ((c2 + 1) * 2 * value - c2)) / 2
    : ((2 * value - 2) ** 2 * ((c2 + 1) * (value * 2 - 2) + c2) + 2) / 2;
});

export { easingsFunctions };
