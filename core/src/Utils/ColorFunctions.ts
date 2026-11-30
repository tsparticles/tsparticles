import type { IHsl, IHsla, IRgb } from "../Interfaces/ColorTypes.js";
import { defaultAlpha, percentDenominator } from "./Constants.js";
import { hMax, rgbMax } from "./ColorConstants.js";
import type { IRgba } from "../Interfaces/IRgba.js";

const double = 2,
  half = 0.5,
  lMax = 100,
  lMin = 0,
  phaseNumerator = 1,
  sMax = 100,
  sMin = 0,
  sNormalizedOffset = 1,
  sextuple = 6,
  triple = 3;

/** Parses an alpha channel expressed as a fraction or a percentage. */
export function parseAlpha(input?: string): number {
  if (!input) {
    return defaultAlpha;
  }

  return input.endsWith("%")
    ? Number.parseFloat(input) / percentDenominator
    : Number.parseFloat(input);
}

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

/** Converts HSL channels to encoded sRGB channels with integer precision. */
export function hslToRgb(hsl: IHsl): IRgb {
  const h = ((hsl.h % hMax) + hMax) % hMax,
    s = Math.max(sMin, Math.min(sMax, hsl.s)),
    l = Math.max(lMin, Math.min(lMax, hsl.l)),
    hNormalized = h / hMax,
    sNormalized = s / sMax,
    lNormalized = l / lMax;

  if (s === sMin) {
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

/** Converts HSL channels to floating-point encoded sRGB channels. */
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

/** Converts HSLA color to RGBA color. */
export function hslaToRgba(hsla: IHsla): IRgba {
  const rgb = hslToRgb(hsla);

  return { a: hsla.a, b: rgb.b, g: rgb.g, r: rgb.r };
}
