import {
  EmitterShapeBase,
  type IEmitterShapeGenerator,
  type IRandomPositionData,
} from "@tsparticles/plugin-emitters";
import {
  type ICoordinates,
  type IDimension,
  type IRgba,
  half,
  isFunction,
  isNull,
  isString,
  safeDocument,
} from "@tsparticles/core";
import {
  getCanvasImageData,
  getImageData,
  getTextData,
} from "@tsparticles/canvas-utils";
import type { CanvasPixelData } from "./types.js";
import type { EmittersCanvasShapeOptions } from "./Options/Classes/EmittersCanvasShapeOptions.js";

type EmitterContainer = Parameters<IEmitterShapeGenerator["generate"]>[0];

const maxRetries = 100;

export class EmittersCanvasShape extends EmitterShapeBase<EmittersCanvasShapeOptions> {
  filter: (pixel: IRgba, colorSpace?: "display-p3" | "srgb") => boolean;
  pixelData: CanvasPixelData;
  scale: number;

  readonly #container;

  constructor(
    container: EmitterContainer,
    position: ICoordinates,
    size: IDimension,
    fill: boolean,
    options: EmittersCanvasShapeOptions,
  ) {
    super(position, size, fill, options);

    this.#container = container;

    const filter = options.filter,
      minAlpha = 0;

    let filterFunc: (
      pixel: IRgba,
      colorSpace?: "display-p3" | "srgb",
    ) => boolean = (pixel): boolean => pixel.a > minAlpha;

    if (isString(filter)) {
      if (filter in globalThis) {
        const wndFilter = (
          globalThis as unknown as Record<
            string,
            (pixel: IRgba, colorSpace?: "display-p3" | "srgb") => boolean
          >
        )[filter];

        if (isFunction(wndFilter)) {
          filterFunc = wndFilter;
        }
      }
    } else {
      filterFunc = filter;
    }

    this.filter = filterFunc;

    this.scale = options.scale;

    this.pixelData = {
      pixels: [],
      height: 0,
      width: 0,
    };
  }

  async init(): Promise<void> {
    let pixelData: CanvasPixelData | undefined;

    const options = this.options,
      selector = options.selector,
      pixels = options.pixels,
      image = options.image,
      element = options.element,
      text = options.text,
      offset = pixels.offset;

    if (image) {
      const url = image.src;

      if (!url) {
        return;
      }

      pixelData = await getImageData(
        url,
        offset,
        this.#container.canvas.render.settings,
      );
    } else if (element ?? selector) {
      const canvas =
        element ??
        (selector && safeDocument().querySelector<HTMLCanvasElement>(selector));

      if (!canvas) {
        return;
      }

      const context = canvas.getContext(
        "2d",
        this.#container.canvas.render.settings,
      );

      if (!context) {
        return;
      }

      pixelData = getCanvasImageData(context, canvas, offset);
    } else {
      const data = getTextData(
        text,
        offset,
        this.fill,
        this.#container.canvas.render.settings,
      );

      if (isNull(data)) {
        return;
      }

      pixelData = data;
    }

    this.pixelData = pixelData;
  }

  randomPosition(random: () => number): IRandomPositionData | null {
    const { height, width } = this.pixelData,
      data = this.pixelData,
      position = this.position,
      scale = this.scale,
      positionOffset = {
        x: position.x - width * scale * half,
        y: position.y - height * scale * half,
      };

    for (let i = 0; i < maxRetries; i++) {
      const nextIndex = Math.floor(random() * width * height),
        pixelPos = {
          x: nextIndex % width,
          y: Math.floor(nextIndex / width),
        },
        row = data.pixels[pixelPos.y];

      if (!row) {
        continue;
      }

      const pixel = row[pixelPos.x];

      if (!pixel) {
        continue;
      }

      const shouldCreateParticle = this.filter(
        pixel,
        data.colorSpace ?? "srgb",
      );

      if (!shouldCreateParticle) {
        continue;
      }

      return {
        position: {
          x: pixelPos.x * scale + positionOffset.x,
          y: pixelPos.y * scale + positionOffset.y,
        },
        color: { ...pixel },
        colorSpace: data.colorSpace ?? "srgb",
        opacity: pixel.a,
      };
    }

    return null;
  }

  override resize(position: ICoordinates, size: IDimension): void {
    super.resize(position, size);
  }
}
