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
import {
  defaultAlpha,
  defaultRgbMin,
  identity,
  midColorValue,
  none,
  percentDenominator,
  randomColorValue,
} from "./Constants.js";
import { displayP3ToOklch, mixOklch, rgbToOklch } from "./OklchUtils.js";
import { hMax, rgbMax } from "./ColorConstants.js";
import type { HdrMode } from "../Enums/Modes/HdrMode.js";
import type { IColorManager } from "../Interfaces/IColorManager.js";
import type { IOptionsColor } from "../Interfaces/IOptionsColor.js";
import type { RangeValue } from "../Types/RangeValue.js";
import { getRangeValue } from "./RangeUtils.js";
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
  hueGradsPerTurn = 400,
  defaultOpacity = 1;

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

    // Bare l/c/h values are canonical OKLCH; CIELCH objects use the lch field.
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

      return;
    }

    for (const manager of provider.getColorManagers()) {
      const resolved = manager.handleRangeColorOklch(color),
        normalized = resolved ? normalizeOklchaResult(resolved) : undefined;

      if (normalized) {
        return normalized;
      }
    }
  }

  return undefined;
}

/** Formats a canonical OKLCH color at the output boundary. */
export function getOklchStyle(
  color: IOklch | IOklcha,
  opacity = defaultOpacity,
): string {
  const alpha = opacity * ("a" in color ? color.a : defaultAlpha);

  return getCachedStyle(
    `oklch-css-${color.l}-${color.c}-${color.h}-${alpha}`,
    () => {
      return `oklch(${color.l.toString()}% ${color.c.toString()} ${color.h.toString()} / ${alpha.toString()})`;
    },
  );
}

/**
 * @deprecated Use {@link getOklchStyle}; legacy destination arguments are ignored.
 */
export function getStyleFromOklch(
  color: IOklch | IOklcha,
  _hdr: boolean,
  opacity?: number,
  _peakNits?: number,
  _mode?: HdrMode,
  _outputColorSpace: PredefinedColorSpace = "srgb",
): string {
  return getOklchStyle(color, opacity ?? defaultOpacity);
}
