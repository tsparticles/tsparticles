import type { IOklch, IOklcha } from "../Interfaces/ColorTypes.js";
import {
  clamp,
  getRangeMax,
  getRangeMin,
  getRangeValue,
  setRangeValue,
} from "./RangeUtils.js";
import {
  defaultAlpha,
  identity,
  millisecondsToSeconds,
  none,
  percentDenominator,
} from "./Constants.js";
import { AnimationStatus } from "../Enums/AnimationStatus.js";
import type { IColorAnimation } from "../Interfaces/IColorAnimation.js";
import type { IDelta } from "../Interfaces/IDelta.js";
import type { IOklchAnimation } from "../Interfaces/IOklchAnimation.js";
import type { IParticleColorAnimation } from "../Interfaces/IParticleValueAnimation.js";
import type { IParticleOklchAnimation } from "../Interfaces/IParticleOklchAnimation.js";

const decayOffset = 1,
  defaultLoops = 0,
  defaultTime = 0,
  defaultVelocity = 0;

function requireRandom(random: (() => number) | undefined): () => number {
  if (!random) {
    throw new Error("A random provider is required for this math operation.");
  }

  return random;
}

function getRandomValue(random: () => number): number {
  const value = random();

  return Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 1 - Number.EPSILON)
    : 0;
}

function randomInRangeValue(
  value: number | { max: number; min: number },
  random: () => number,
): number {
  const max = getRangeMax(value),
    minValue = getRangeMin(value),
    min = max === minValue ? none : minValue;

  return getRandomValue(random) * (max - min) + min;
}

/** Creates per-particle h/c/l state from a resolved color and animation options. */
export function getOklchAnimationFromOklch(
  oklch: IOklch | IOklcha,
  animationOptions: IOklchAnimation | undefined,
  reduceFactor: number,
  random?: () => number,
): IParticleOklchAnimation {
  const result: IParticleOklchAnimation = {
    a: "a" in oklch ? oklch.a : defaultAlpha,
    c: { enable: false, value: oklch.c, min: 0, max: 0.4 },
    h: { enable: false, value: oklch.h, min: 0, max: 360 },
    l: { enable: false, value: oklch.l, min: 0, max: percentDenominator },
  };

  if (animationOptions) {
    // Preserve the established HSL hue rotation speed, which was expressed as a percentage.
    setColorAnimation(
      result.h,
      animationOptions.h,
      reduceFactor / percentDenominator,
      random,
    );
    setColorAnimation(result.c, animationOptions.c, reduceFactor, random);
    setColorAnimation(result.l, animationOptions.l, reduceFactor, random);
  }

  return result;
}

function setColorAnimation(
  colorValue: IParticleColorAnimation,
  colorAnimation: IColorAnimation,
  reduceFactor: number,
  random?: () => number,
): void {
  colorValue.enable = colorAnimation.enable;
  colorValue.min = colorAnimation.min;
  colorValue.max = colorAnimation.max;

  if (colorValue.enable) {
    colorValue.velocity =
      getRangeValue(colorAnimation.speed, random) * reduceFactor;
    colorValue.decay =
      decayOffset - getRangeValue(colorAnimation.decay, random);
    colorValue.status = AnimationStatus.increasing;
    colorValue.loops = defaultLoops;
    colorValue.maxLoops = getRangeValue(colorAnimation.count, random);
    colorValue.time = defaultTime;
    colorValue.delayTime =
      getRangeValue(colorAnimation.delay, random) * millisecondsToSeconds;

    if (!colorAnimation.sync) {
      const randomProvider = requireRandom(random);

      colorValue.velocity *= getRandomValue(randomProvider);
      colorValue.value *= getRandomValue(randomProvider);
    }

    colorValue.initialValue = colorValue.value;
    colorValue.offset = setRangeValue(colorAnimation.offset);
  } else {
    colorValue.velocity = defaultVelocity;
  }
}

/** Updates one particle color channel animation. */
export function updateColorValue(
  data: IParticleColorAnimation,
  decrease: boolean,
  delta: IDelta,
  _hdr?: boolean,
  random?: () => number,
  wrap = false,
): void {
  const minLoops = none,
    minDelay = none,
    maxLoops = data.maxLoops ?? minLoops,
    loops = data.loops ?? minLoops;

  if (
    !data.enable ||
    (maxLoops > minLoops && (wrap ? loops >= maxLoops : loops > maxLoops))
  ) {
    return;
  }

  data.time ??= defaultTime;

  if (
    (data.delayTime ?? minDelay) > minDelay &&
    data.time < (data.delayTime ?? minDelay)
  ) {
    data.time += delta.value;
  }

  if (
    (data.delayTime ?? minDelay) > minDelay &&
    data.time < (data.delayTime ?? minDelay)
  ) {
    return;
  }

  const offset = data.offset
      ? randomInRangeValue(data.offset, requireRandom(random))
      : none,
    velocity = (data.velocity ?? defaultVelocity) * delta.factor + offset,
    decay = data.decay ?? identity,
    max = data.max,
    min = data.min;

  if (!decrease || data.status === AnimationStatus.increasing) {
    data.value += velocity;

    if (wrap && max > min && data.value >= max) {
      const range = max - min,
        loops = Math.max(1, Math.floor((data.value - min) / range));

      data.value = min + ((((data.value - min) % range) + range) % range);
      data.loops = (data.loops ?? none) + loops;
    } else if (wrap && max > min && data.value < min) {
      const range = max - min,
        loops = Math.max(1, Math.ceil((min - data.value) / range));

      data.value = min + ((((data.value - min) % range) + range) % range);
      data.loops = (data.loops ?? none) + loops;
    } else if (data.value > max) {
      data.loops ??= none;
      data.loops++;

      if (decrease) {
        data.status = AnimationStatus.decreasing;
      } else {
        data.value -= max;
      }
    }
  } else {
    data.value -= velocity;

    if (data.value < min) {
      data.loops ??= none;
      data.loops++;

      data.status = AnimationStatus.increasing;
    }
  }

  if (data.velocity && decay !== identity) {
    data.velocity *= decay;
  }

  data.value = clamp(data.value, min, max);
}

/** Updates the h/c/l channels in a particle color animation. */
export function updateColor(
  color: IParticleOklchAnimation | undefined,
  delta: IDelta,
  hdr?: boolean,
  random?: () => number,
): void {
  if (!color) {
    return;
  }

  updateColorValue(color.h, false, delta, hdr, random, true);
  updateColorValue(color.c, true, delta, hdr, random);
  updateColorValue(color.l, true, delta, hdr, random);
}
