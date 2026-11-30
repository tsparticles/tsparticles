import type {
  IColor,
  IHsl,
  IHsla,
  IOklch,
  IOklcha,
  IRangeColor,
  IRgb,
  IRgba,
} from "../Core/Interfaces/Colors.js";
import {
  type IColorProvider,
  getOklchStyle,
  getRandomRgbColor,
  getStyleFromOklch,
  normalizeOklchaResult,
  getLinkColor as resolveLinkColor,
  getLinkRandomColor as resolveLinkRandomColor,
  rangeColorToOklch as resolveRangeColorToOklch,
} from "@tsparticles/core";
import {
  defaultAlpha,
  double,
  hMax,
  hMin,
  hPhase,
  half,
  lFactor,
  lMax,
  lMin,
  none,
  percentDenominator,
  phaseNumerator,
  randomColorValue,
  rgbMax,
  sMax,
  sMin,
  sNormalizedOffset,
  sextuple,
  triple,
} from "../Core/Utils/Constants.js";
import { isArray, isString } from "./TypeUtils.js";
import { mapOklchToSrgb, mixOklch } from "./OklchUtils.js";
import { AlterType } from "../Enums/Types/AlterType.js";
import type { IOptionsColor } from "../Options/Interfaces/IOptionsColor.js";
import type { IParticleOklchAnimation } from "../Core/Interfaces/IParticleOklchAnimation.js";
import type { Particle } from "../Core/Particles/Particle.js";
import type { PluginManager } from "../Core/Engine/PluginManager.js";
import { clamp } from "./MathUtils.js";
import { itemFromArray } from "./Utils.js";

export { getOklchStyle, getStyleFromOklch };
export {
  getOklchAnimationFromOklch,
  updateColor,
  updateColorValue,
} from "@tsparticles/core";

const rgbNoiseThreshold = 0.001;

function cleanSrgbRoundoff(color: IRgb): IRgb {
  const clean = (channel: number): number => {
    const integer = Math.round(channel);

    return Math.abs(channel - integer) < rgbNoiseThreshold ? integer : channel;
  };

  return { b: clean(color.b), g: clean(color.g), r: clean(color.r) };
}

/**
 * Converts a string to a RGBA color.
 * @param pluginManager - The plugin manager
 * @param input - A string that represents a color.
 * @returns the converted color from string to {@link IRgba} interfaec
 */
function stringToRgba(
  pluginManager: PluginManager,
  input: string,
): IRgba | undefined {
  if (!input) {
    return;
  }

  const color = rangeColorToOklch(pluginManager, input),
    mapped = color ? mapOklchToSrgb(color).rgb : undefined;

  return color && mapped
    ? { ...cleanSrgbRoundoff(mapped), a: color.a }
    : undefined;
}

/**
 * Gets the particles color
 * @param pluginManager - the plugin manager
 * @param input - the input color to convert in {@link IRgb} object
 * @param index - the array index, if needed
 * @param useIndex - set to false for ignoring the index parameter
 * @returns returns a RGB color in the given range
 */
export function rangeColorToRgb(
  pluginManager: PluginManager,
  input?: string | IRangeColor,
  index?: number,
  useIndex = true,
): IRgb | undefined {
  const raw = isString(input) ? input : input?.value;

  if (raw === randomColorValue) {
    return getRandomRgbColor(
      undefined,
      undefined,
      pluginManager.engine.getRandomFn(),
    );
  }

  const color = input
    ? rangeColorToOklch(pluginManager, input, index, useIndex)
    : undefined;

  return color ? mapOklchToSrgb(color).rgb : undefined;
}

/**
 * Gets the particles color
 * @param pluginManager - the plugin manager
 * @param input - the input color to convert in {@link IRgb} object
 * @param index - the array index, if needed
 * @param useIndex - set to false to ignore the index parameter
 * @returns returns an RGB color taken from a {@link IColor} object
 */
export function colorToRgb(
  pluginManager: PluginManager,
  input?: string | IColor,
  index?: number,
  useIndex = true,
): IRgb | undefined {
  if (!input) {
    return;
  }

  let raw: string | undefined;

  if (isString(input)) {
    raw = input;
  } else if (isString(input.value)) {
    raw = input.value;
  }

  if (raw === randomColorValue) {
    return getRandomRgbColor(
      undefined,
      undefined,
      pluginManager.engine.getRandomFn(),
    );
  }

  if (isString(input) || raw !== undefined) {
    return raw ? stringToRgb(pluginManager, raw) : undefined;
  }

  if (isArray(input.value)) {
    const value = itemFromArray(
      input.value,
      index,
      useIndex,
      pluginManager.engine.getRandomFn(),
    );

    return value ? colorToRgb(pluginManager, { value }) : undefined;
  }

  for (const manager of pluginManager.engine.getColorManagers()) {
    const handled = manager.handleColorOklch(input),
      resolved = handled ? normalizeOklchaResult(handled) : undefined,
      mapped = resolved ? mapOklchToSrgb(resolved).rgb : undefined;

    if (mapped) {
      return cleanSrgbRoundoff(mapped);
    }
  }

  const color = rangeColorToOklch(pluginManager, input, index, useIndex);

  return color ? cleanSrgbRoundoff(mapOklchToSrgb(color).rgb) : undefined;
}

/**
 * Gets the particles color
 * @param pluginManager - the plugin manager
 * @param color - the input color to convert in {@link IHsl} object
 * @param index - the array index, if needed
 * @param useIndex - set to false to ignore the index parameter
 * @returns the {@link IHsl} object
 */
export function rangeColorToHsl(
  pluginManager: PluginManager,
  color: string | IRangeColor | undefined,
  index?: number,
  useIndex = true,
): IHsl | undefined {
  const rgb = rangeColorToRgb(pluginManager, color, index, useIndex);

  return rgb ? rgbToHsl(rgb) : undefined;
}

/** Resolves a color through the engine's registered color managers. */
export function rangeColorToOklch(
  pluginManager: PluginManager,
  color: string | IColor | IRangeColor | undefined,
  index?: number,
  useIndex = true,
): IOklcha | undefined {
  const provider: IColorProvider = {
    getColorManagers: () => pluginManager.engine.getColorManagers(),
    getRandomFn: () => pluginManager.engine.getRandomFn(),
  };

  return resolveRangeColorToOklch(provider, color, index, useIndex);
}

/**
 * Converts rgb color to hsl color
 * @param color - rgb color to convert
 * @returns hsl color
 */
export function rgbToHsl(color: IRgb): IHsl {
  const r1 = color.r / rgbMax,
    g1 = color.g / rgbMax,
    b1 = color.b / rgbMax,
    max = Math.max(r1, g1, b1),
    min = Math.min(r1, g1, b1),
    // Calculate L:
    res = {
      h: hMin,
      l: (max + min) * half,
      s: sMin,
    };

  if (max !== min) {
    // Calculate S:
    res.s =
      res.l < half
        ? (max - min) / (max + min)
        : (max - min) / (double - max - min);
    // Calculate H:
    if (r1 === max) {
      res.h = (g1 - b1) / (max - min);
    } else if (g1 === max) {
      res.h = double + (b1 - r1) / (max - min);
    } else {
      res.h = double * double + (r1 - g1) / (max - min);
    }
  }

  res.l *= lMax;
  res.s *= sMax;
  res.h *= hPhase;

  if (res.h < hMin) {
    res.h += hMax;
  }

  if (res.h >= hMax) {
    res.h -= hMax;
  }

  return res;
}

/**
 * Gets alpha value from string color
 * @param pluginManager - the plugin manager
 * @param input - the input color to convert in alpha value
 * @returns the alpha value
 */
export function stringToAlpha(
  pluginManager: PluginManager,
  input: string,
): number | undefined {
  return stringToRgba(pluginManager, input)?.a;
}

/**
 * Converts hexadecimal string (HTML color code) in a {@link IRgb} object
 * @param pluginManager - the plugin manager
 * @param input - the hexadecimal string (#f70 or #ff7700)
 * @returns the {@link IRgb} object
 */
export function stringToRgb(
  pluginManager: PluginManager,
  input: string,
): IRgb | undefined {
  return stringToRgba(pluginManager, input);
}

/**
 * Converts a Hue Saturation Lightness ({@link IHsl}) object in a {@link IRgb} object
 * @param temp1 - The temp1
 * @param temp2 - The temp2
 * @param temp3 - The temp3
 * @returns the {@link IRgb} object
 */
function hslChannel(temp1: number, temp2: number, temp3: number): number {
  const temp3Min = 0,
    temp3Max = 1;

  if (temp3 < temp3Min) {
    temp3++;
  }

  if (temp3 > temp3Max) {
    temp3--;
  }

  if (temp3 * sextuple < temp3Max) {
    return temp1 + (temp2 - temp1) * sextuple * temp3;
  }

  if (temp3 * double < temp3Max) {
    return temp2;
  }

  if (temp3 * triple < temp3Max * double) {
    const temp3Offset = double / triple;

    return temp1 + (temp2 - temp1) * (temp3Offset - temp3) * sextuple;
  }

  return temp1;
}

/**
 *
 * @param hsl - The HSL color
 * @returns The result
 */
export function hslToRgb(hsl: IHsl): IRgb {
  // Ensure that h, s, and l are in the valid range
  const h = ((hsl.h % hMax) + hMax) % hMax,
    s = Math.max(sMin, Math.min(sMax, hsl.s)),
    l = Math.max(lMin, Math.min(lMax, hsl.l)),
    // Convert h, s, and l to the range [0, 1]
    hNormalized = h / hMax,
    sNormalized = s / sMax,
    lNormalized = l / lMax;

  if (s === sMin) {
    // If saturation is 0, the color is grayscale
    const grayscaleValue = Math.round(lNormalized * rgbMax);

    return { r: grayscaleValue, g: grayscaleValue, b: grayscaleValue };
  }

  const temp2 =
      lNormalized < half
        ? lNormalized * (sNormalizedOffset + sNormalized)
        : lNormalized + sNormalized - lNormalized * sNormalized,
    temp1 = double * lNormalized - temp2,
    phaseThird = phaseNumerator / triple,
    red = Math.min(
      rgbMax,
      rgbMax * hslChannel(temp1, temp2, hNormalized + phaseThird),
    ),
    green = Math.min(rgbMax, rgbMax * hslChannel(temp1, temp2, hNormalized)),
    blue = Math.min(
      rgbMax,
      rgbMax * hslChannel(temp1, temp2, hNormalized - phaseThird),
    );

  return { r: Math.round(red), g: Math.round(green), b: Math.round(blue) };
}

/**
 *
 * @param hsl - The HSL color
 * @returns The result with floating-point RGB values (0.0-255.0)
 */
export function hslToRgbFloat(hsl: IHsl): IRgb {
  const h = ((hsl.h % hMax) + hMax) % hMax,
    s = Math.max(sMin, Math.min(sMax, hsl.s)),
    l = Math.max(lMin, Math.min(lMax, hsl.l)),
    hNormalized = h / hMax,
    sNormalized = s / sMax,
    lNormalized = l / lMax;

  if (s === sMin) {
    const grayscaleValue = lNormalized * rgbMax;

    return { r: grayscaleValue, g: grayscaleValue, b: grayscaleValue };
  }

  const temp2 =
      lNormalized < half
        ? lNormalized * (sNormalizedOffset + sNormalized)
        : lNormalized + sNormalized - lNormalized * sNormalized,
    temp1 = double * lNormalized - temp2,
    phaseThird = phaseNumerator / triple,
    red = Math.min(
      rgbMax,
      rgbMax * hslChannel(temp1, temp2, hNormalized + phaseThird),
    ),
    green = Math.min(rgbMax, rgbMax * hslChannel(temp1, temp2, hNormalized)),
    blue = Math.min(
      rgbMax,
      rgbMax * hslChannel(temp1, temp2, hNormalized - phaseThird),
    );

  return { r: red, g: green, b: blue };
}

/**
 * Converts HSLA color to RGBA color
 * @param hsla - the HSLA color to convert
 * @returns the RGBA color
 */
export function hslaToRgba(hsla: IHsla): IRgba {
  const rgbResult = hslToRgb(hsla);

  return {
    a: hsla.a,
    b: rgbResult.b,
    g: rgbResult.g,
    r: rgbResult.r,
  };
}

/**
 * Returns a random ({@link IRgb}) color
 * @param min - the minimum value for the color
 * @param hdr - the HDR flag
 * @returns the random ({@link IRgb}) color
 */
export { getRandomRgbColor };

/** Mixes canonical colors in rectangular OKLab and returns canonical OKLCH. */
export function colorMixOklch(
  color1: IOklch | IOklcha,
  color2: IOklch | IOklcha,
  size1: number,
  size2: number,
): IOklcha {
  return mixOklch(color1, color2, size1, size2);
}

/**
 * Gets the link color between two linked particles
 * @param p1 - the first particle
 * @param p2 - the second particle
 * @param linkColor - the link color configuration
 * @param hdr - the HDR flag
 * @returns the calculated link color
 */
export function getLinkColor(
  p1: Particle,
  p2?: Particle,
  linkColor?: string | IRgb | IOklcha,
  _hdr?: boolean,
): IOklcha | undefined {
  return resolveLinkColor(p1, p2, linkColor, _hdr);
}

/**
 * Gets a random link color or a specific one based on parameters
 * @param pluginManager - the plugin manager
 * @param optColor - the color option
 * @param blink - whether the link color blinks
 * @param consent - whether the user consented
 * @returns a link color
 */
export function getLinkRandomColor(
  pluginManager: PluginManager,
  optColor: string | IOptionsColor,
  blink: boolean,
  consent: boolean,
): IOklcha | string | undefined {
  const provider: IColorProvider = {
    getColorManagers: () => pluginManager.engine.getColorManagers(),
    getRandomFn: () => pluginManager.engine.getRandomFn(),
  };

  return resolveLinkRandomColor(provider, optColor, blink, consent);
}

/** Gets the canonical OKLCH value from particle channel state. */
export function getOklchFromAnimation(
  animation?: IParticleOklchAnimation,
): IOklcha | undefined {
  return animation === undefined
    ? undefined
    : {
        a: animation.a,
        c: animation.c.value,
        h: animation.h.value,
        l: animation.l.value,
      };
}

/**
 * Alters HSL values for enlighten or darken the given color.
 * @param color - The color to enlighten or darken.
 * @param type - The type of alteration.
 * @param value - The value of the alteration.
 * @returns the altered {@link IHsl} color
 */
export function alterHsl(color: IHsl, type: AlterType, value: number): IHsl {
  return {
    h: color.h,
    s: color.s,
    l: color.l + (type === AlterType.darken ? -lFactor : lFactor) * value,
  };
}

/** Alters OKLCH lightness while preserving chroma and hue. */
export function alterOklch(
  color: IOklch | IOklcha,
  type: AlterType,
  value: number,
): IOklcha {
  return {
    ...color,
    a: "a" in color ? color.a : defaultAlpha,
    l: clamp(
      color.l + (type === AlterType.darken ? -1 : 1) * value,
      none,
      percentDenominator,
    ),
  };
}
