import { type IOklcha, hMax, half } from "@tsparticles/core";
import type { IColorTransitionStopState } from "./Types.js";

const minProgress = 0,
  maxProgress = 1,
  firstIndex = 0,
  halfHue = hMax * half,
  achromaticThreshold = 1e-7;

/**
 * Linear interpolation between two values
 * @param a - The start value
 * @param b - The end value
 * @param t - The interpolation factor, between 0 and 1
 * @returns The interpolated value
 */
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Interpolates two hues along the shortest path on the color wheel
 * @param a - The start hue
 * @param b - The end hue
 * @param t - The interpolation factor, between 0 and 1
 * @returns The interpolated hue, normalized to the 0-360 range
 */
function lerpHue(a: number, b: number, t: number): number {
  const delta = ((b - a + halfHue + hMax) % hMax) - halfHue;

  return (a + delta * t + hMax) % hMax;
}

/**
 * Interpolates the transition color for the given progress
 * @param stops - The transition stops, sorted by offset
 * @param progress - The transition progress, between 0 and 1
 * @param out - Optional reusable output object, avoiding per-frame allocations
 * @returns The interpolated color, or undefined when there are no stops
 */
export function interpolateStops(
  stops: IColorTransitionStopState[],
  progress: number,
  out?: IOklcha,
): IOklcha | undefined {
  const first = stops[firstIndex],
    last = stops[stops.length - 1];

  if (!first || !last) {
    return undefined;
  }

  if (stops.length === 1 || progress <= first.offset) {
    return first.color;
  }

  if (progress >= last.offset) {
    return last.color;
  }

  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i],
      b = stops[i + 1];

    if (!a || !b || progress > b.offset) {
      continue;
    }

    if (progress === b.offset) {
      return b.color;
    }

    const span = b.offset - a.offset,
      t = span > 0 ? (progress - a.offset) / span : 0,
      start = a.color,
      end = b.color,
      result = out ?? { a: 0, c: 0, h: 0, l: 0 };

    result.a = lerp(start.a, end.a, t);
    result.c = lerp(start.c, end.c, t);
    result.h = start.c < achromaticThreshold ? end.h : start.h;

    if (start.c >= achromaticThreshold && end.c >= achromaticThreshold) {
      result.h = lerpHue(start.h, end.h, t);
    }

    result.l = lerp(start.l, end.l, t);

    return result;
  }

  return last.color;
}

/**
 * Reads the life progress of a particle
 * @param life - The particle life state, when the life updater created one, in milliseconds
 * @param duration - Optional custom transition duration in milliseconds, overriding the life duration
 * @returns The life progress between 0 and 1, or undefined when the particle has no finite advancing life clock
 */
export function getLifeProgress(life?: { duration: number; time: number }, duration?: number): number | undefined {
  // An infinite (-1) or otherwise non-positive life duration never advances the life
  // clock (the life updater returns before incrementing its time), so no transition
  // can be driven from it, not even with a custom transition duration.
  if (!life || life.duration <= 0 || !Number.isFinite(life.duration)) {
    return undefined;
  }

  const effectiveDuration = duration ?? life.duration;

  if (effectiveDuration <= 0 || !Number.isFinite(effectiveDuration)) {
    return undefined;
  }

  return getElapsedProgress(life.time, effectiveDuration);
}

/**
 * Combines the life progress with the per-particle offset
 * @param progress - The life progress
 * @param offset - The per-particle progress offset
 * @returns The transition progress, wrapped in the 0-1 range
 */
export function applyProgressOffset(progress: number, offset: number): number {
  return offset === minProgress ? progress : (progress + offset) % maxProgress;
}

/**
 * Reads clamped transition progress from elapsed milliseconds
 * @param time - Elapsed time in milliseconds
 * @param duration - Transition duration in milliseconds
 * @returns Clamped progress, or undefined for an invalid duration
 */
export function getElapsedProgress(time: number, duration: number): number | undefined {
  if (duration <= 0 || !Number.isFinite(duration) || !Number.isFinite(time)) {
    return undefined;
  }

  return Math.min(maxProgress, Math.max(minProgress, time / duration));
}
