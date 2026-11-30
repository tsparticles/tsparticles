import type {
  ILab,
  ILch,
  IOklch,
  IOklcha,
  IRgb,
} from "../Core/Interfaces/Colors.js";

const colorConversionConstants = {
  displayP3ToLinearSrgb: {
    blueFromBlue: 1.09827360014097,
    blueFromGreen: -0.0786360455506319,
    blueFromRed: -0.0196375545903344,
    greenFromGreen: 1.04205695470969,
    greenFromRed: -0.04205695470969,
    redFromGreen: -0.22494017628056,
    redFromRed: 1.22494017628056,
  },
  displayP3ToSrgb: {
    blueFromBlue: 0.91030148,
    blueFromGreen: 0.07239572,
    blueFromRed: 0.01708535,
    greenFromGreen: 0.9667835,
    greenFromRed: 0.03319951,
    redFromGreen: 0.17753395,
    redFromRed: 0.82259287,
  },
  labToD65: {
    d50BlueScale: 0.82521,
    d50RedScale: 0.96422,
    d50ToD65: {
      xFromX: 0.955473421488075,
      xFromY: -0.02309845494876471,
      xFromZ: 0.06325924320057072,
      yFromX: -0.0283697093338637,
      yFromY: 1.0099953980813041,
      yFromZ: 0.021041441191917323,
      zFromX: 0.012314014864481998,
      zFromY: -0.020507649298898964,
      zFromZ: 1.330365926242124,
    },
    lab: {
      aScale: 500,
      bScale: 200,
      fOffset: 16,
      fScale: 116,
      kappaDenominator: 27,
      kappaNumerator: 24389,
      lightnessNumerator: 216,
    },
    oklab: {
      aFromL: 1.9779985324311684,
      aFromM: -2.4285922420485799,
      aFromS: 0.450593709617411,
      bFromL: 0.0259040424655478,
      bFromM: 0.7827717124575296,
      bFromS: -0.8086757549230774,
      lightnessFromL: 0.210454268309314,
      lightnessFromM: 0.7936177747023054,
      lightnessFromS: -0.0040720430116193,
      lmsFromX: {
        l: 0.819022437996703,
        m: 0.0329836539323885,
        s: 0.0481771893596242,
      },
      lmsFromY: {
        l: 0.3619062600528904,
        m: 0.9292868615863434,
        s: 0.2642395317527308,
      },
      lmsFromZ: {
        l: -0.1288737815209879,
        m: 0.0361446663506424,
        s: 0.6335478284694309,
      },
    },
    whitePoint: 24389,
  },
  linearSrgbToOklab: {
    aFromL: 1.9779984951,
    aFromM: -2.428592205,
    aFromS: 0.4505937099,
    bFromL: 0.0259040371,
    bFromM: 0.7827717662,
    bFromS: -0.808675766,
    lightnessFromL: 0.2104542553,
    lightnessFromM: 0.793617785,
    lightnessFromS: -0.0040720468,
    lmsFromRed: { l: 0.4122214708, m: 0.2119034982, s: 0.0883024619 },
    lmsFromGreen: { l: 0.5363325363, m: 0.6806995451, s: 0.2817188376 },
    lmsFromBlue: { l: 0.0514459929, m: 0.1073969566, s: 0.6299787005 },
  },
  oklabToLinearSrgb: {
    blueFromL: -0.0041960863,
    blueFromM: -0.7034186147,
    blueFromS: 1.707614701,
    greenFromL: -1.2684380046,
    greenFromM: 2.6097574011,
    greenFromS: -0.3413193965,
    lFromA: 0.3963377774,
    lFromB: 0.2158037573,
    mFromA: -0.1055613458,
    mFromB: -0.0638541728,
    rFromL: 4.0767416621,
    rFromM: -3.3077115913,
    rFromS: 0.2309699292,
    sFromA: -0.0894841775,
    sFromB: -1.291485548,
  },
  oklabToOklch: {
    lightnessScale: 100,
    maxIterations: 24,
  },
  sRgb: {
    encodedOffset: 0.055,
    encodedScale: 1.055,
    linearScale: 12.92,
    linearToEncodedThreshold: 0.0031308,
    encodedToLinearThreshold: 0.04045,
    transferExponent: 2.4,
  },
  hue: {
    fullTurnDegrees: 360,
    halfWeight: 0.5,
    halfTurnDegrees: 180,
  },
  achromaticThreshold: 1e-7,
  rgbScale: 255,
  labToOklab: {
    cubeRootPower: 3,
    fOffset: 16,
    fScale: 116,
    lightnessScale: 100,
    kappaDenominator: 27,
    kappaNumerator: 24389,
    lightnessNumerator: 216,
  },
  gamut: {
    maximumLightness: 100,
    maxIterations: 24,
  },
};

/** Converts an sRGB channel to linear light. The input is in the 0–255 range. */
function srgbToLinear(value: number): number {
  const channel = value / colorConversionConstants.rgbScale;

  return Math.abs(channel) <=
    colorConversionConstants.sRgb.encodedToLinearThreshold
    ? channel / colorConversionConstants.sRgb.linearScale
    : Math.sign(channel) *
        ((Math.abs(channel) + colorConversionConstants.sRgb.encodedOffset) /
          colorConversionConstants.sRgb.encodedScale) **
          colorConversionConstants.sRgb.transferExponent;
}

/** Converts a linear sRGB channel to its encoded form in the 0–255 range. */
function linearToSrgb(value: number): number {
  const channel =
    Math.abs(value) <= colorConversionConstants.sRgb.linearToEncodedThreshold
      ? colorConversionConstants.sRgb.linearScale * value
      : Math.sign(value) *
        (colorConversionConstants.sRgb.encodedScale *
          Math.abs(value) **
            (1 / colorConversionConstants.sRgb.transferExponent) -
          colorConversionConstants.sRgb.encodedOffset);

  return channel * colorConversionConstants.rgbScale;
}

/** Converts linear-light sRGB channels to OKLCH without quantizing intermediates. */
function linearSrgbToOklch(r: number, g: number, b: number): IOklch {
  const coefficients = colorConversionConstants.linearSrgbToOklab,
    l = Math.cbrt(
      coefficients.lmsFromRed.l * r +
        coefficients.lmsFromGreen.l * g +
        coefficients.lmsFromBlue.l * b,
    ),
    m = Math.cbrt(
      coefficients.lmsFromRed.m * r +
        coefficients.lmsFromGreen.m * g +
        coefficients.lmsFromBlue.m * b,
    ),
    s = Math.cbrt(
      coefficients.lmsFromRed.s * r +
        coefficients.lmsFromGreen.s * g +
        coefficients.lmsFromBlue.s * b,
    ),
    lightness =
      coefficients.lightnessFromL * l +
      coefficients.lightnessFromM * m +
      coefficients.lightnessFromS * s,
    a =
      coefficients.aFromL * l +
      coefficients.aFromM * m +
      coefficients.aFromS * s,
    bAxis =
      coefficients.bFromL * l +
      coefficients.bFromM * m +
      coefficients.bFromS * s,
    chroma = Math.hypot(a, bAxis);

  return {
    c: chroma,
    h:
      chroma < colorConversionConstants.achromaticThreshold
        ? 0
        : (Math.atan2(bAxis, a) *
            (colorConversionConstants.hue.halfTurnDegrees / Math.PI) +
            colorConversionConstants.hue.fullTurnDegrees) %
          colorConversionConstants.hue.fullTurnDegrees,
    l: lightness * colorConversionConstants.oklabToOklch.lightnessScale,
  };
}

/** Converts an sRGB color to OKLCH without quantizing intermediate values. */
export function rgbToOklch(color: IRgb): IOklch {
  return linearSrgbToOklch(
    srgbToLinear(color.r),
    srgbToLinear(color.g),
    srgbToLinear(color.b),
  );
}

/** Converts CSS CIELAB (D50) directly to OKLCH (D65), without an sRGB round trip. */
export function labToOklch(color: ILab): IOklch {
  const labConstants = colorConversionConstants.labToOklab,
    d65Constants = colorConversionConstants.labToD65,
    fy = (color.l + labConstants.fOffset) / labConstants.fScale,
    fx = fy + color.aAxis / d65Constants.lab.aScale,
    fz = fy - color.bAxis / d65Constants.lab.bScale,
    epsilon = d65Constants.lab.lightnessNumerator / d65Constants.whitePoint,
    kappa = d65Constants.whitePoint / d65Constants.lab.kappaDenominator,
    xr =
      fx ** labConstants.cubeRootPower > epsilon
        ? fx ** labConstants.cubeRootPower
        : (labConstants.fScale * fx - labConstants.fOffset) / kappa,
    yr =
      color.l > kappa * epsilon
        ? fy ** labConstants.cubeRootPower
        : color.l / kappa,
    zr =
      fz ** labConstants.cubeRootPower > epsilon
        ? fz ** labConstants.cubeRootPower
        : (labConstants.fScale * fz - labConstants.fOffset) / kappa,
    x50 = xr * d65Constants.d50RedScale,
    y50 = yr,
    z50 = zr * d65Constants.d50BlueScale,
    d50ToD65 = d65Constants.d50ToD65,
    x = d50ToD65.xFromX * x50 + d50ToD65.xFromY * y50 + d50ToD65.xFromZ * z50,
    y = d50ToD65.yFromX * x50 + d50ToD65.yFromY * y50 + d50ToD65.yFromZ * z50,
    z = d50ToD65.zFromX * x50 + d50ToD65.zFromY * y50 + d50ToD65.zFromZ * z50,
    oklab = d65Constants.oklab,
    l = Math.cbrt(
      oklab.lmsFromX.l * x + oklab.lmsFromY.l * y + oklab.lmsFromZ.l * z,
    ),
    m = Math.cbrt(
      oklab.lmsFromX.m * x + oklab.lmsFromY.m * y + oklab.lmsFromZ.m * z,
    ),
    s = Math.cbrt(
      oklab.lmsFromX.s * x + oklab.lmsFromY.s * y + oklab.lmsFromZ.s * z,
    ),
    lightness =
      oklab.lightnessFromL * l +
      oklab.lightnessFromM * m +
      oklab.lightnessFromS * s,
    a = oklab.aFromL * l + oklab.aFromM * m + oklab.aFromS * s,
    b = oklab.bFromL * l + oklab.bFromM * m + oklab.bFromS * s,
    chroma = Math.hypot(a, b);

  return {
    c: chroma,
    h:
      chroma < colorConversionConstants.achromaticThreshold
        ? 0
        : (Math.atan2(b, a) *
            (colorConversionConstants.hue.halfTurnDegrees / Math.PI) +
            colorConversionConstants.hue.fullTurnDegrees) %
          colorConversionConstants.hue.fullTurnDegrees,
    l: lightness * colorConversionConstants.labToOklab.lightnessScale,
  };
}

/** Converts CSS CIELCH (D50) directly to OKLCH (D65), without an sRGB round trip. */
export function lchToOklch(color: ILch): IOklch {
  const angle =
    color.h * (Math.PI / colorConversionConstants.hue.halfTurnDegrees);

  return labToOklch({
    aAxis: color.c * Math.cos(angle),
    bAxis: color.c * Math.sin(angle),
    l: color.l,
  });
}

/** Converts Display-P3 encoded channels to OKLCH through linear-light sRGB coordinates. */
export function displayP3ToOklch(color: IRgb): IOklch {
  const r = srgbToLinear(color.r),
    g = srgbToLinear(color.g),
    b = srgbToLinear(color.b),
    coefficients = colorConversionConstants.displayP3ToLinearSrgb;

  return linearSrgbToOklch(
    coefficients.redFromRed * r + coefficients.redFromGreen * g,
    coefficients.greenFromRed * r + coefficients.greenFromGreen * g,
    coefficients.blueFromRed * r +
      coefficients.blueFromGreen * g +
      coefficients.blueFromBlue * b,
  );
}

/** Converts encoded sRGB channels to encoded Display-P3 coordinates. */
export function rgbToDisplayP3Float(color: IRgb): IRgb {
  const r = srgbToLinear(color.r),
    g = srgbToLinear(color.g),
    b = srgbToLinear(color.b),
    coefficients = colorConversionConstants.displayP3ToSrgb;

  return {
    b: linearToSrgb(
      coefficients.blueFromRed * r +
        coefficients.blueFromGreen * g +
        coefficients.blueFromBlue * b,
    ),
    g: linearToSrgb(
      coefficients.greenFromRed * r + coefficients.greenFromGreen * g,
    ),
    r: linearToSrgb(
      coefficients.redFromRed * r + coefficients.redFromGreen * g,
    ),
  };
}

/** Converts OKLCH to extended sRGB coordinates in the 0–255 range, without gamut mapping. */
export function oklchToRgbFloat(color: IOklch): IRgb {
  const coefficients = colorConversionConstants.oklabToLinearSrgb,
    angle = color.h * (Math.PI / colorConversionConstants.hue.halfTurnDegrees),
    a = color.c * Math.cos(angle),
    b = color.c * Math.sin(angle),
    normalizedLightness =
      color.l / colorConversionConstants.oklabToOklch.lightnessScale,
    l = normalizedLightness + coefficients.lFromA * a + coefficients.lFromB * b,
    m = normalizedLightness + coefficients.mFromA * a + coefficients.mFromB * b,
    s = normalizedLightness + coefficients.sFromA * a + coefficients.sFromB * b,
    l3 = l ** colorConversionConstants.labToOklab.cubeRootPower,
    m3 = m ** colorConversionConstants.labToOklab.cubeRootPower,
    s3 = s ** colorConversionConstants.labToOklab.cubeRootPower;

  return {
    b: linearToSrgb(
      coefficients.blueFromL * l3 +
        coefficients.blueFromM * m3 +
        coefficients.blueFromS * s3,
    ),
    g: linearToSrgb(
      coefficients.greenFromL * l3 +
        coefficients.greenFromM * m3 +
        coefficients.greenFromS * s3,
    ),
    r: linearToSrgb(
      coefficients.rFromL * l3 +
        coefficients.rFromM * m3 +
        coefficients.rFromS * s3,
    ),
  };
}

function mapOklchToGamut(
  color: IOklch,
  convert: (color: IOklch) => IRgb,
): { color: IOklch; rgb: IRgb } {
  const candidate = {
      ...color,
      l: Math.min(
        colorConversionConstants.gamut.maximumLightness,
        Math.max(0, color.l),
      ),
    },
    candidateRgb = convert(candidate),
    inGamut = (rgb: IRgb): boolean =>
      rgb.r >= 0 &&
      rgb.r <= colorConversionConstants.rgbScale &&
      rgb.g >= 0 &&
      rgb.g <= colorConversionConstants.rgbScale &&
      rgb.b >= 0 &&
      rgb.b <= colorConversionConstants.rgbScale;

  if (inGamut(candidateRgb)) {
    return { color: candidate, rgb: candidateRgb };
  }

  let low = 0,
    high = candidate.c,
    mappedChroma = 0;

  const probe = { ...candidate, c: 0 };

  for (
    let iteration = 0;
    iteration < colorConversionConstants.gamut.maxIterations;
    iteration++
  ) {
    const chroma = (low + high) / 2;

    probe.c = chroma;

    const probeRgb = convert(probe);

    if (inGamut(probeRgb)) {
      low = chroma;
      mappedChroma = chroma;
    } else {
      high = chroma;
    }
  }

  const mapped = { ...candidate, c: mappedChroma };

  return { color: mapped, rgb: convert(mapped) };
}

/** Maps OKLCH to sRGB by reducing chroma at constant lightness and hue. */
export function mapOklchToSrgb(color: IOklch): { color: IOklch; rgb: IRgb } {
  return mapOklchToGamut(color, oklchToRgbFloat);
}

/** Converts OKLCH to floating-point Display-P3 channels without gamut mapping. */
export function oklchToDisplayP3Float(color: IOklch): IRgb {
  return rgbToDisplayP3Float(oklchToRgbFloat(color));
}

/** Maps OKLCH to Display-P3 by reducing chroma at constant lightness and hue. */
export function mapOklchToDisplayP3(color: IOklch): {
  color: IOklch;
  rgb: IRgb;
} {
  return mapOklchToGamut(color, oklchToDisplayP3Float);
}

/** Mixes rectangular OKLab coordinates with premultiplied color weights and independently mixed alpha. */
export function mixOklch(
  color1: IOklch | IOklcha,
  color2: IOklch | IOklcha,
  weight1: number,
  weight2: number,
): IOklcha {
  const totalWeight = weight1 + weight2,
    firstWeight =
      totalWeight > 0
        ? weight1 / totalWeight
        : colorConversionConstants.hue.halfWeight,
    secondWeight =
      totalWeight > 0
        ? weight2 / totalWeight
        : colorConversionConstants.hue.halfWeight,
    firstAlpha = "a" in color1 ? color1.a : 1,
    secondAlpha = "a" in color2 ? color2.a : 1,
    alpha = firstAlpha * firstWeight + secondAlpha * secondWeight,
    firstColorWeight =
      alpha > 0 ? (firstAlpha * firstWeight) / alpha : firstWeight,
    secondColorWeight =
      alpha > 0 ? (secondAlpha * secondWeight) / alpha : secondWeight,
    firstAngle =
      color1.h * (Math.PI / colorConversionConstants.hue.halfTurnDegrees),
    secondAngle =
      color2.h * (Math.PI / colorConversionConstants.hue.halfTurnDegrees),
    a =
      color1.c * Math.cos(firstAngle) * firstColorWeight +
      color2.c * Math.cos(secondAngle) * secondColorWeight,
    b =
      color1.c * Math.sin(firstAngle) * firstColorWeight +
      color2.c * Math.sin(secondAngle) * secondColorWeight,
    chroma = Math.hypot(a, b);

  return {
    a: alpha,
    c: chroma,
    h:
      chroma < colorConversionConstants.achromaticThreshold
        ? 0
        : (Math.atan2(b, a) *
            (colorConversionConstants.hue.halfTurnDegrees / Math.PI) +
            colorConversionConstants.hue.fullTurnDegrees) %
          colorConversionConstants.hue.fullTurnDegrees,
    l: color1.l * firstColorWeight + color2.l * secondColorWeight,
  };
}

/** Returns an OKLCH color with a wrapped hue and finite channels. */
export function normalizeOklch(color: IOklch): IOklch | undefined {
  if (![color.l, color.c, color.h].every(Number.isFinite) || color.c < 0) {
    return;
  }

  const fullTurnDegrees = colorConversionConstants.hue.fullTurnDegrees;

  return {
    c: color.c,
    h: ((color.h % fullTurnDegrees) + fullTurnDegrees) % fullTurnDegrees,
    l: color.l,
  };
}
