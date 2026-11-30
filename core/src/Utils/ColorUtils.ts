import type {
  IColor,
  IOklch,
  IOklcha,
  IRangeColor,
  IRangeOklch,
  IRangeSpacedRgb,
  IRangeValueColor,
  IRgb,
  ISpacedRgb,
  IValueColor,
} from "../Interfaces/ColorTypes.js";
import { clamp, getRangeValue } from "./RangeUtils.js";
import {
  defaultAlpha,
  defaultRgbMin,
  identity,
  midColorValue,
  none,
  percentDenominator,
  randomColorValue,
} from "./Constants.js";
import {
  displayP3ToOklch,
  mapOklchToDisplayP3,
  mapOklchToSrgb,
  mixOklch,
  oklchToDisplayP3Float,
  rgbToOklch,
} from "./OklchUtils.js";
import { hMax, rgbMax } from "./ColorConstants.js";
import { HdrMode } from "../Enums/Modes/HdrMode.js";
import type { IColorManager } from "../Interfaces/IColorManager.js";
import type { IOptionsColor } from "../Interfaces/IOptionsColor.js";
import type { RangeValue } from "../Types/RangeValue.js";
import { isString } from "./TypeUtils.js";
import { itemFromArray } from "./ArrayUtils.js";
import { parseAlpha } from "./ColorFunctions.js";

/** Supplies native color managers and the engine's random source to color resolution. */
export interface IColorProvider {
  /** Returns managers for custom color syntaxes and structures. */
  getColorManagers(): Iterable<IColorManager>;
  /** Returns the configured random function. */
  getRandomFn(): () => number;
}

/** Particle color access needed by link color helpers. */
export interface ILinkColorParticleSource {
  /** Particle container and its color provider. */
  readonly container: { readonly engine: IColorProvider };
  /** Gets the resolved fill color. */
  getFillColor(): IOklcha | undefined;
  /** Gets the particle radius. */
  getRadius(): number;
  /** Gets the resolved stroke color. */
  getStrokeColor(): IOklcha | undefined;
}

const styleCache = new Map<string, string>(),
  maxStyleCacheSize = 2000,
  maxHdrCacheMisses = 64,
  hdrCacheProbeInterval = 64,
  maxNits = 400,
  hueGradsPerTurn = 400,
  defaultOpacity = 1,
  sdrReferenceWhiteNits = 203,
  acesA = 2.51,
  acesB = 0.03,
  acesC = 2.43,
  acesD = 0.59,
  acesE = 0.14,
  saturationBoost = 1.15,
  lightnessBoost = 1.05,
  temperatureR = 1.05,
  temperatureB = 0.95,
  contrastFactor = 1.1,
  displayP3LuminanceR = 0.2289745641,
  displayP3LuminanceG = 0.6917385218,
  displayP3LuminanceB = 0.0792869141,
  dynamicLuminanceFactor = 2,
  channelCount = 3,
  srgbThreshold = 0.04045,
  srgbDivisor = 12.92,
  srgbOffset = 0.055,
  srgbScale = 1.055,
  srgbExponent = 2.4,
  linearThreshold = 0.0031308,
  linearScale = 12.92;

let hdrCacheMisses = 0,
  hdrCacheCooldown = 0,
  lastOklchStyle:
    | {
        alpha: number;
        color: IOklch;
        hdr: boolean;
        mode: HdrMode | undefined;
        outputColorSpace: PredefinedColorSpace;
        peakNits: number | undefined;
        style: string;
      }
    | undefined;

/** Returns an RGB color sampled with the same normalized random range as the engine. */
export function getRandomRgbColor(
  min: number | undefined,
  hdr: boolean | undefined,
  random: () => number,
): IRgb {
  const fixedMin = min ?? defaultRgbMin,
    sampleChannel = (channelMin: number, channelMax: number): number =>
      getRangeValue({ min: 0, max: 1 }, random) * (channelMax - channelMin) +
      channelMin;

  if (hdr) {
    return {
      r: sampleChannel(fixedMin, rgbMax),
      g: sampleChannel(fixedMin, rgbMax),
      b: sampleChannel(fixedMin, rgbMax),
    };
  }

  const fixedMax = rgbMax + identity,
    getRgbInRangeValue = (): number =>
      Math.floor(sampleChannel(fixedMin, fixedMax));

  return {
    b: getRgbInRangeValue(),
    g: getRgbInRangeValue(),
    r: getRgbInRangeValue(),
  };
}

/** Mixes canonical colors in OKLab and returns canonical OKLCH. */
export function colorMixOklch(
  color1: IOklch | IOklcha,
  color2: IOklch | IOklcha,
  size1: number,
  size2: number,
): IOklcha {
  return mixOklch(color1, color2, size1, size2);
}

/** Resolves a link color from particle state and the engine-independent color provider. */
export function getLinkColor(
  p1: ILinkColorParticleSource,
  p2?: ILinkColorParticleSource,
  linkColor?: string | IRgb | IOklcha,
  _hdr?: boolean,
): IOklcha | undefined {
  if (linkColor === randomColorValue) {
    return {
      ...rgbToOklch(
        getRandomRgbColor(
          undefined,
          undefined,
          p1.container.engine.getRandomFn(),
        ),
      ),
      a: defaultAlpha,
    };
  } else if (linkColor === midColorValue) {
    const sourceColor = p1.getFillColor() ?? p1.getStrokeColor(),
      destColor = p2?.getFillColor() ?? p2?.getStrokeColor();

    if (sourceColor && destColor && p2) {
      return colorMixOklch(
        sourceColor,
        destColor,
        p1.getRadius(),
        p2.getRadius(),
      );
    }

    return sourceColor ?? destColor;
  } else {
    if (isString(linkColor)) {
      return rangeColorToOklch(p1.container.engine, linkColor);
    }

    if (linkColor && "r" in linkColor) {
      return { ...rgbToOklch(linkColor), a: defaultAlpha };
    }

    return linkColor;
  }
}

/** Resolves the link color option, including blink/consent handling for random colors. */
export function getLinkRandomColor(
  provider: IColorProvider,
  optColor: string | IOptionsColor,
  blink: boolean,
  consent: boolean,
): IOklcha | string | undefined {
  const color = isString(optColor) ? optColor : optColor.value;

  if (color === randomColorValue) {
    if (consent) {
      return rangeColorToOklch(provider, { value: color });
    }

    return blink ? randomColorValue : midColorValue;
  } else if (color === midColorValue) {
    return midColorValue;
  }

  return rangeColorToOklch(provider, { value: color });
}

function getCachedStyle(key: string, generator: () => string): string {
  let cached = styleCache.get(key);

  if (!cached) {
    cached = generator();

    cacheStyle(key, cached);
  }

  return cached;
}

/** Stores a derived style in the bounded, owner-independent output cache. */
function cacheStyle(key: string, style: string): void {
  if (styleCache.size >= maxStyleCacheSize) {
    styleCache.clear();
  }

  styleCache.set(key, style);
}

/** Rechecks the HDR map periodically when a stream has little reuse. */
function getCachedOklchHdrStyle(
  color: IOklch,
  alpha: number,
  peakNits?: number,
  mode?: HdrMode,
): string {
  if (hdrCacheCooldown > 0) {
    hdrCacheCooldown--;

    return getHdrStyleFromRgb(
      oklchToDisplayP3Float(color),
      alpha,
      peakNits,
      mode,
    );
  }

  const key = `oklch-hdr-${color.l}-${color.c}-${color.h}-${alpha}-${peakNits ?? maxNits}-${mode ?? HdrMode.standard}`,
    cached = styleCache.get(key);

  if (cached) {
    hdrCacheMisses = 0;

    return cached;
  }

  hdrCacheMisses = Math.min(hdrCacheMisses + 1, maxHdrCacheMisses);

  if (hdrCacheMisses === maxHdrCacheMisses) {
    hdrCacheCooldown = hdrCacheProbeInterval;
  }

  const style = getHdrStyleFromRgb(
    oklchToDisplayP3Float(color),
    alpha,
    peakNits,
    mode,
  );

  cacheStyle(key, style);

  return style;
}

function getHdrStyleFromRgb(
  color: IRgb,
  opacity?: number,
  peakNits = maxNits,
  mode: HdrMode = HdrMode.standard,
): string {
  const headroom = peakNits / sdrReferenceWhiteNits,
    middleGray = 0.18,
    mapped = hdrToneMapColor(color, headroom, middleGray, mode);

  return `color(display-p3 ${mapped.r.toString()} ${mapped.g.toString()} ${mapped.b.toString()} / ${(opacity ?? defaultOpacity).toString()})`;
}

function hdrToneMapColor(
  color: IRgb,
  headroom: number,
  middleGray: number,
  mode: HdrMode,
): IRgb {
  const rNorm = color.r / rgbMax,
    gNorm = color.g / rgbMax,
    bNorm = color.b / rgbMax;

  if (
    mode !== HdrMode.natural &&
    mode !== HdrMode.vivid &&
    mode !== HdrMode.cinematic &&
    mode !== HdrMode.dynamic
  ) {
    return { b: bNorm, g: gNorm, r: rNorm };
  }

  const maxChannel = Math.max(identity, headroom),
    rLinear = srgbToLinear(rNorm),
    gLinear = srgbToLinear(gNorm),
    bLinear = srgbToLinear(bNorm),
    luminance =
      displayP3LuminanceR * rLinear +
      displayP3LuminanceG * gLinear +
      displayP3LuminanceB * bLinear,
    mappedLuminance = hdrToneMap(luminance, headroom, middleGray),
    scale = luminance > none ? mappedLuminance / luminance : identity,
    adjusted = applyHdrModeAdjustments(
      clamp(rLinear * scale, none, maxChannel),
      clamp(gLinear * scale, none, maxChannel),
      clamp(bLinear * scale, none, maxChannel),
      mode,
      maxChannel,
    );

  return {
    b: linearToSrgb(adjusted.b),
    g: linearToSrgb(adjusted.g),
    r: linearToSrgb(adjusted.r),
  };
}

function hdrToneMap(
  normalized: number,
  headroom: number,
  middleGray: number,
): number {
  if (normalized <= middleGray) {
    return acesFilmic(normalized);
  }

  const expanded =
    normalized + (normalized - middleGray) * (headroom - identity);

  return acesFilmic(expanded);
}

/**
 * ACES Filmic tone mapping approximation
 * @param x - the linear value to map
 * @returns the tone-mapped value in [0, 1]
 */
function acesFilmic(x: number): number {
  return clamp(
    (x * (acesA * x + acesB)) / (x * (acesC * x + acesD) + acesE),
    none,
    identity,
  );
}

/**
 * Converts a signed sRGB-compatible gamma-encoded channel to linear light
 * @param c - the encoded channel, including extended values outside [0, 1]
 * @returns the linear value
 */
function srgbToLinear(c: number): number {
  return Math.abs(c) <= srgbThreshold
    ? c / srgbDivisor
    : Math.sign(c) *
        Math.pow((Math.abs(c) + srgbOffset) / srgbScale, srgbExponent);
}

/**
 * Converts a signed linear channel to sRGB-compatible encoded space
 * @param c - the linear channel, including values above 1 for HDR
 * @returns the encoded channel
 */
function linearToSrgb(c: number): number {
  return Math.abs(c) <= linearThreshold
    ? c * linearScale
    : Math.sign(c) *
        (srgbScale * Math.pow(Math.abs(c), identity / srgbExponent) -
          srgbOffset);
}

/**
 * Applies HDR mode-specific color adjustments after tone mapping
 * @param r - the red channel
 * @param g - the green channel
 * @param b - the blue channel
 * @param mode - the HDR rendering mode
 * @param maxChannel - the maximum linear channel value the display can reproduce
 * @returns the adjusted RGB values
 */
function applyHdrModeAdjustments(
  r: number,
  g: number,
  b: number,
  mode: HdrMode,
  maxChannel: number,
): { b: number; g: number; r: number } {
  switch (mode) {
    case HdrMode.vivid: {
      const avg = (r + g + b) / channelCount;

      return {
        b: clamp(
          clamp(avg + (b - avg) * saturationBoost, none, maxChannel) *
            lightnessBoost,
          none,
          maxChannel,
        ),
        g: clamp(
          clamp(avg + (g - avg) * saturationBoost, none, maxChannel) *
            lightnessBoost,
          none,
          maxChannel,
        ),
        r: clamp(
          clamp(avg + (r - avg) * saturationBoost, none, maxChannel) *
            lightnessBoost,
          none,
          maxChannel,
        ),
      };
    }

    case HdrMode.cinematic: {
      const tempR = r * temperatureR,
        tempB = b * temperatureB,
        avg = (tempR + g + tempB) / channelCount;

      return {
        b: clamp(avg + (tempB - avg) * contrastFactor, none, maxChannel),
        g: clamp(avg + (g - avg) * contrastFactor, none, maxChannel),
        r: clamp(avg + (tempR - avg) * contrastFactor, none, maxChannel),
      };
    }

    case HdrMode.dynamic: {
      const luminance =
          displayP3LuminanceR * r +
          displayP3LuminanceG * g +
          displayP3LuminanceB * b,
        vividWeight = Math.min(identity, luminance * dynamicLuminanceFactor),
        naturalWeight = identity - vividWeight,
        avg = (r + g + b) / channelCount,
        vividR =
          clamp(avg + (r - avg) * saturationBoost, none, maxChannel) *
          lightnessBoost,
        vividG =
          clamp(avg + (g - avg) * saturationBoost, none, maxChannel) *
          lightnessBoost,
        vividB =
          clamp(avg + (b - avg) * saturationBoost, none, maxChannel) *
          lightnessBoost;

      return {
        b: clamp(b * naturalWeight + vividB * vividWeight, none, maxChannel),
        g: clamp(g * naturalWeight + vividG * vividWeight, none, maxChannel),
        r: clamp(r * naturalWeight + vividR * vividWeight, none, maxChannel),
      };
    }

    case HdrMode.standard:
      return { b, g, r };

    case HdrMode.natural:
    default:
      return { b, g, r };
  }
}

export function normalizeOklchaResult(color: IOklcha): IOklcha | undefined {
  if (
    ![color.a, color.c, color.h, color.l].every(Number.isFinite) ||
    color.a < none ||
    color.a > identity ||
    color.c < none ||
    color.l < none ||
    color.l > percentDenominator
  ) {
    return;
  }

  return { ...color, h: ((color.h % hMax) + hMax) % hMax };
}

function parseCssHueAngle(value: number, unit?: string): number {
  switch (unit?.toLowerCase()) {
    case "rad":
      return (value * hMax) / (2 * Math.PI);

    case "grad":
      return (value * hMax) / hueGradsPerTurn;

    case "turn":
      return value * hMax;

    default:
      return value;
  }
}

/** Resolves an input color to canonical OKLCH (lightness 0–100). */
export function rangeColorToOklch(
  provider: IColorProvider,
  color: string | IColor | IRangeColor | undefined,
  index?: number,
  useIndex = true,
): IOklcha | undefined {
  if (!color) {
    return;
  }

  if (isString(color)) {
    for (const manager of provider.getColorManagers()) {
      if (manager.accepts(color)) {
        const resolved = manager.parseStringOklch(color),
          normalized = resolved ? normalizeOklchaResult(resolved) : undefined;

        if (normalized) {
          return normalized;
        }

        break;
      }
    }

    const match =
      /^oklch\(\s*([+-]?(?:\d+\.?\d*|\.\d+))(%?)\s+([+-]?(?:\d+\.?\d*|\.\d+))\s+([+-]?(?:\d+\.?\d*|\.\d+))(deg|°|rad|grad|turn)?(?:\s*\/\s*(0|1|0?\.\d+|\d{1,3}%))?\s*\)$/i.exec(
        color,
      );

    if (match) {
      const rawLightness = Number(match[1]),
        lightness = rawLightness * (match[2] ? identity : percentDenominator),
        chroma = Number(match[3]),
        hue = parseCssHueAngle(Number(match[4]), match[5]),
        alpha = parseAlpha(match[6]);

      if (
        ![lightness, chroma, hue, alpha].every(Number.isFinite) ||
        rawLightness < none ||
        rawLightness > (match[2] ? percentDenominator : identity) ||
        chroma < none ||
        alpha < none ||
        alpha > identity
      ) {
        return;
      }

      return {
        a: alpha,
        c: chroma,
        h: ((hue % hMax) + hMax) % hMax,
        l: lightness,
      };
    }

    const p3Match =
      /^color\(\s*display-p3\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?%?)\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?%?)\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?%?)(?:\s*\/\s*(0|1|0?\.\d+|\d{1,3}%))?\s*\)$/i.exec(
        color,
      );

    if (p3Match) {
      const parseChannel = (channel: string): number =>
          (channel.endsWith("%")
            ? Number.parseFloat(channel) / percentDenominator
            : Number.parseFloat(channel)) * rgbMax,
        r = parseChannel(p3Match[1] ?? "0"),
        g = parseChannel(p3Match[2] ?? "0"),
        b = parseChannel(p3Match[3] ?? "0"),
        alpha = parseAlpha(p3Match[4]);

      if (
        [r, g, b, alpha].every(Number.isFinite) &&
        alpha >= none &&
        alpha <= identity
      ) {
        return { ...displayP3ToOklch({ r, g, b }), a: alpha };
      }
    }
  } else if (isString(color.value)) {
    return rangeColorToOklch(provider, color.value, index, useIndex);
  } else if (Array.isArray(color.value)) {
    const value = itemFromArray(
      color.value,
      index,
      useIndex,
      provider.getRandomFn(),
    );

    return value
      ? rangeColorToOklch(
          provider,
          isString(value) ? value : { value: value as IRangeColor["value"] },
        )
      : undefined;
  } else if (typeof color.value === "object") {
    const rawValue = color.value as { rgb?: unknown } | null,
      sourceValue =
        rawValue?.rgb && typeof rawValue.rgb === "object"
          ? rawValue.rgb
          : color.value,
      source = sourceValue as
        | (Partial<ISpacedRgb & IRangeSpacedRgb> & {
            a?: number | RangeValue;
            b?: number | RangeValue;
            colorSpace?: string;
            g?: number | RangeValue;
            hdr?: unknown;
            p3?: unknown;
            r?: number | RangeValue;
          })
        | undefined;

    if (
      source?.r !== undefined &&
      source.g !== undefined &&
      source.b !== undefined
    ) {
      // A boolean cannot describe an HDR source transfer function, scale, and reference white.
      // Reject it here instead of letting a legacy RGB manager silently treat it as sRGB.
      if ("hdr" in source) {
        return;
      }

      const hasColorSpace = source.colorSpace !== undefined,
        hasP3 = source.p3 !== undefined;

      if (
        (hasColorSpace &&
          source.colorSpace !== "srgb" &&
          source.colorSpace !== "display-p3") ||
        (hasP3 && typeof source.p3 !== "boolean") ||
        (hasColorSpace &&
          hasP3 &&
          (source.p3 ? "display-p3" : "srgb") !== source.colorSpace)
      ) {
        return;
      }

      const random = provider.getRandomFn(),
        r = getRangeValue(source.r, random),
        g = getRangeValue(source.g, random),
        b = getRangeValue(source.b, random),
        alpha =
          source.a === undefined
            ? defaultAlpha
            : getRangeValue(source.a, random);

      if (
        [r, g, b, alpha].every(Number.isFinite) &&
        alpha >= none &&
        alpha <= identity
      ) {
        const channels = { b, g, r },
          sourceColorSpace =
            source.colorSpace ?? (source.p3 ? "display-p3" : "srgb"),
          converted =
            sourceColorSpace === "display-p3"
              ? displayP3ToOklch(channels)
              : rgbToOklch(channels);

        return { ...converted, a: alpha };
      }

      return;
    }

    for (const manager of provider.getColorManagers()) {
      const resolved = manager.handleRangeColorOklch(color),
        normalized = resolved ? normalizeOklchaResult(resolved) : undefined;

      if (normalized) {
        return normalized;
      }
    }

    const value = color.value as
        IValueColor | IRangeValueColor | IOklch | IOklcha | IRangeOklch,
      oklch = ("oklch" in value ? value.oklch : value) as
        IOklch | IRangeOklch | undefined;

    if (oklch && "c" in oklch && "h" in oklch && "l" in oklch) {
      const random = provider.getRandomFn(),
        l = getRangeValue(oklch.l, random),
        c = getRangeValue(oklch.c, random),
        h = getRangeValue(oklch.h, random),
        alpha = (oklch as unknown as { a?: number }).a ?? defaultAlpha;

      if (
        [l, c, h, alpha].every(Number.isFinite) &&
        c >= none &&
        l >= none &&
        l <= percentDenominator &&
        alpha >= none &&
        alpha <= identity
      ) {
        return {
          a: alpha,
          c,
          h: ((h % hMax) + hMax) % hMax,
          l,
        };
      }
    }
  }

  return undefined;
}

/** Formats a canonical OKLCH color at the output boundary. */
export function getStyleFromOklch(
  color: IOklch | IOklcha,
  hdr: boolean,
  opacity?: number,
  peakNits?: number,
  mode?: HdrMode,
  outputColorSpace: PredefinedColorSpace = "srgb",
): string {
  const alpha =
      (opacity ?? defaultOpacity) * ("a" in color ? color.a : defaultAlpha),
    last = lastOklchStyle;

  if (
    last?.color.l === color.l &&
    last.color.c === color.c &&
    last.color.h === color.h &&
    last.alpha === alpha &&
    last.hdr === hdr &&
    last.mode === mode &&
    last.outputColorSpace === outputColorSpace &&
    last.peakNits === peakNits
  ) {
    return last.style;
  }

  const style = hdr
    ? getCachedOklchHdrStyle(color, alpha, peakNits, mode)
    : getCachedStyle(
        `oklch-css-${color.l}-${color.c}-${color.h}-${alpha}-${outputColorSpace}`,
        () => {
          const mappedColor =
            outputColorSpace === "display-p3"
              ? mapOklchToDisplayP3(color).color
              : mapOklchToSrgb(color).color;

          return `oklch(${mappedColor.l.toString()}% ${mappedColor.c.toString()} ${mappedColor.h.toString()} / ${alpha.toString()})`;
        },
      );

  if (last) {
    last.alpha = alpha;
    last.color.l = color.l;
    last.color.c = color.c;
    last.color.h = color.h;
    last.hdr = hdr;
    last.mode = mode;
    last.outputColorSpace = outputColorSpace;
    last.peakNits = peakNits;
    last.style = style;
  } else {
    lastOklchStyle = {
      alpha,
      color: { l: color.l, c: color.c, h: color.h },
      hdr,
      mode,
      outputColorSpace,
      peakNits,
      style,
    };
  }

  return style;
}
