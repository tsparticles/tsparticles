import {
  type IColor,
  type IColorManager,
  type ILab,
  type IRangeColor,
  type IRangeLab,
  type IRangeValueColor,
  type IRgb,
  type IRgba,
  type IValueColor,
  getRangeValue,
  parseAlpha,
} from "@tsparticles/engine";
import { labToRgb, labaToRgba } from "./utils.js";

const labRegex = /lab\(\s*([\d.]+)%\s+([-\d.]+)\s+([-\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/i;

/** LAB color manager */
export class LabColorManager implements IColorManager {
  /**
   * Checks if the input starts with lab
   * @param input - The input value
   * @returns The boolean value
   */
  accepts(input: string): boolean {
    return input.startsWith("lab");
  }

  /**
   * Converts an IColor to RGB
   * @param color - The color
   * @returns The value, or undefined if not available
   */
  handleColor(color: IColor): IRgb | undefined {
    const colorValue = color.value as IValueColor,
      labColor = colorValue.lab ?? (color.value as ILab);

    if (!("l" in labColor) || !("aAxis" in labColor) || !("bAxis" in labColor)) {
      return;
    }

    return labToRgb(labColor); // Handle LAB conversion
  }

  /**
   * Converts an IRangeColor to RGB
   * @param color - The color
   * @returns The value, or undefined if not available
   */
  handleRangeColor(color: IRangeColor): IRgb | undefined {
    const colorValue = color.value as IRangeValueColor,
      labColor = colorValue.lab ?? (color.value as IRangeLab); // Support for LAB

    if (!("l" in labColor) || !("aAxis" in labColor) || !("bAxis" in labColor)) {
      return;
    }

    return labToRgb({
      l: getRangeValue(labColor.l),
      aAxis: getRangeValue(labColor.aAxis),
      bAxis: getRangeValue(labColor.bAxis),
    });
  }

  /**
   * Parses a LAB color string to RGBA
   * @param input - The input value
   * @returns The value, or undefined if not available
   */
  parseString(input: string): IRgba | undefined {
    if (!this.accepts(input)) {
      return;
    }

    const result = labRegex.exec(input),
      indexes = {
        l: 1, // Lightness
        aAxis: 2, // Green-red axis
        bAxis: 3, // Blue-yellow axis
        a: 4, // Optional alpha for LAB
      };

    if (!result) {
      return;
    }

    const l = Number(result[indexes.l]),
      aAxis = Number(result[indexes.aAxis]),
      bAxis = Number(result[indexes.bAxis]);

    // the character classes above also match malformed numbers such as "1.2.3" or "-", which Number turns into NaN
    if (Number.isNaN(l) || Number.isNaN(aAxis) || Number.isNaN(bAxis)) {
      return;
    }

    const alphaStr = result[indexes.a];

    // validate the full alpha token: must be a plain decimal or a percent value, not "." or "0.5.5"
    if (alphaStr !== undefined && !/^(?:\d+(?:\.\d+)?|\.\d+)%?$/.test(alphaStr)) {
      return;
    }

    return labaToRgba({
      a: parseAlpha(alphaStr),
      aAxis,
      bAxis,
      l,
    });
  }
}
