import { type HdrMode, type IOklcha, getStyleFromOklch } from "@tsparticles/core";
import type { ILogger, ImageParticle } from "./types.js";
import type { IImageShape } from "./IImageShape.js";

/** Image shape types */
export const shapeTypes = ["image", "images"];

const stringStart = 0,
  defaultOpacity = 1;

/**
 * The image interface, used for keeping useful data for drawing
 */
export interface IImage {
  color?: IOklcha;
  element?: CanvasImageSource;
  error: boolean;
  loading: boolean;
  name: string;
  ratio?: number;
  replaceColor?: boolean;
  source: string;
  svgData?: string;
  type: string;
}

/**
 * The particle image, containing also some particles options
 */
export interface IParticleImage {
  color?: IOklcha;
  data: IImage;
  element?: CanvasImageSource;
  loaded?: boolean;
  ratio: number;
  replaceColor: boolean;
  source: string;
}

/**
 * The Particle extension type
 */
/**
 * The color regex for replacing values in SVG data
 */
const currentColorRegex =
  /(#(?:[0-9a-f]{2}){2,4}|(#[0-9a-f]{3})|(rgb|hsl)a?\((-?\d+%?[,\s]+){2,3}\s*[\d.]+%?\))|currentcolor/gi;

/**
 * Replaces the color in SVG files when replace color is set
 * @param imageShape - the image used for replacing SVG data
 * @param color - the replace color value
 * @param opacity - the color opacity
 * @param hdr - The HDR flag
 * @param peakNits - The peak brightness in nits
 * @param mode - The HDR mode
 * @returns the new SVG data
 */
function replaceColorSvg(
  imageShape: IImage,
  color: IOklcha,
  opacity: number,
  hdr = false,
  peakNits?: number,
  mode?: HdrMode,
  outputColorSpace: PredefinedColorSpace = "srgb",
): string {
  const { svgData } = imageShape;

  if (!svgData) {
    return "";
  }

  const colorStyle = getStyleFromOklch(color, hdr, opacity, peakNits, mode, outputColorSpace);

  /* set color to svg element */
  if (svgData.includes("fill")) {
    return svgData.replaceAll(currentColorRegex, () => colorStyle);
  }

  const preFillIndex = svgData.indexOf(">");

  return `${svgData.substring(stringStart, preFillIndex)} fill="${colorStyle}"${svgData.substring(preFillIndex)}`;
}

/**
 * Loads the given image
 * @param image - the image to load
 */
export async function loadImage(image: IImage, logger: ILogger): Promise<void> {
  if (typeof Image === "undefined" && typeof createImageBitmap === "function") {
    try {
      const source =
          typeof document !== "undefined" ? new URL(image.source, document.baseURI).toString() : image.source,
        response = await fetch(source),
        bitmap = await createImageBitmap(await response.blob());

      image.element = bitmap;
      image.loading = false;
      image.error = !response.ok;

      if (!response.ok) {
        logger.error(`Error loading image: ${image.source}`);
      }
    } catch {
      image.element = undefined;
      image.error = true;
      image.loading = false;
      logger.error(`Error loading image: ${image.source}`);
    }

    return;
  }

  return new Promise<void>(resolve => {
    image.loading = true;

    const img = new Image();

    image.element = img;

    img.addEventListener("load", () => {
      image.loading = false;

      resolve();
    });

    img.addEventListener("error", () => {
      image.element = undefined;
      image.error = true;
      image.loading = false;

      logger.error(`Error loading image: ${image.source}`);

      resolve();
    });

    img.src = image.source;
  });
}

/**
 * Downloads the SVG image data, using `fetch`
 * @param image - the image to download
 */
export async function downloadSvgImage(image: IImage, logger: ILogger): Promise<void> {
  if (image.type !== "svg") {
    await loadImage(image, logger);

    return;
  }

  image.loading = true;

  const response = await fetch(image.source);

  if (response.ok) {
    image.svgData = await response.text();
  } else {
    logger.error("Image not found");

    image.error = true;
  }

  image.loading = false;
}

/**
 * Replaces the color in a SVG image
 * @param image - the SVG image to replace
 * @param imageData - the image shape data
 * @param color - the replacement color
 * @param particle - the particle where the replaced data is going to be used
 * @param hdr - The HDR flag
 * @param peakNits - The peak brightness in nits
 * @param mode - The HDR mode
 * @returns the image with the color replaced
 */
export function replaceImageColor(
  image: IImage,
  imageData: IImageShape,
  color: IOklcha,
  particle: ImageParticle,
  hdr = false,
  peakNits?: number,
  mode?: HdrMode,
  logger?: ILogger,
): Promise<IParticleImage> {
  const svgColoredData = replaceColorSvg(
      image,
      color,
      particle.opacity?.value ?? defaultOpacity,
      hdr,
      peakNits,
      mode,
      particle.container.outputColorSpace,
    ),
    imageRes: IParticleImage = {
      color,
      data: {
        ...image,
        svgData: svgColoredData,
      },
      loaded: false,
      ratio: imageData.width / imageData.height,
      replaceColor: imageData.replaceColor,
      source: imageData.src,
    };

  return new Promise<IParticleImage>(resolve => {
    const svg = new Blob([svgColoredData], { type: "image/svg+xml" }), // prepare to create img with colored svg,
      url = URL.createObjectURL(svg);

    if (typeof Image === "undefined" && typeof createImageBitmap === "function") {
      void (async (): Promise<void> => {
        try {
          const bitmap = await createImageBitmap(await (await fetch(url)).blob());

          imageRes.loaded = true;
          imageRes.element = bitmap;
          resolve(imageRes);
        } catch {
          URL.revokeObjectURL(url);
          const img2 = {
            ...image,
            error: false,
            loading: true,
          };

          if (logger) {
            await loadImage(img2, logger);
          }

          imageRes.loaded = true;
          imageRes.element = img2.element;
          resolve(imageRes);
        }

        URL.revokeObjectURL(url);
      })();

      return;
    }

    const img = new Image();

    img.addEventListener("load", () => {
      imageRes.loaded = true;
      imageRes.element = img;

      resolve(imageRes);

      URL.revokeObjectURL(url);
    });

    const errorHandler = async (): Promise<void> => {
      URL.revokeObjectURL(url);

      const img2 = {
        ...image,
        error: false,
        loading: true,
      };

      // deepcode ignore PromiseNotCaughtGeneral: catch can be ignored
      if (logger) {
        await loadImage(img2, logger);
      }

      imageRes.loaded = true;
      imageRes.element = img2.element;

      resolve(imageRes);
    };

    img.addEventListener("error", () => void errorHandler());

    img.src = url;
  });
}
