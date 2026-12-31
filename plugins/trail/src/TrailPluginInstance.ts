import {
  type IColorProvider,
  type IOklcha,
  getStyleFromOklch,
  inverseFactorNumerator,
  rangeColorToOklch,
  safeDocument,
} from "@tsparticles/core";
import type { TrailContainer } from "./types.js";

const minimumLength = 0;

/** Trail fill data for rendering */
interface ITrailFillData {
  /** The trail fill color */
  color?: IOklcha;
  /** The trail fill image */
  image?: HTMLImageElement | ImageBitmap;
  /** The trail fill opacity */
  opacity: number;
}

export class TrailPluginInstance {
  /** The plugin manager */
  readonly #colorProvider: IColorProvider;
  /** The particles container */
  readonly #container;
  /** The trail fill data */
  #trailFill?: ITrailFillData;

  /**
   * Creates a new TrailPluginInstance
   * @param pluginManager - the plugin manager
   * @param container - the trail container
   */
  constructor(colorProvider: IColorProvider, container: TrailContainer) {
    this.#container = container;
    this.#colorProvider = colorProvider;
  }

  canvasClear(): boolean {
    const container = this.#container,
      trail = container.actualOptions.trail,
      trailFill = this.#trailFill;

    if (!trail?.enable || !trailFill || trail.length <= minimumLength) {
      return false;
    }

    let handled = false;

    const canvas = container.canvas;

    if (trailFill.color) {
      canvas.render.paintBase(
        getStyleFromOklch(
          trailFill.color,
          container.hdr,
          trailFill.opacity,
          container.peakNits,
          container.hdrMode,
          container.outputColorSpace,
        ),
      );

      handled = true;
    } else if (trailFill.image) {
      canvas.render.paintImage(trailFill.image, trailFill.opacity);

      handled = true;
    }

    return handled;
  }

  async init(): Promise<void> {
    try {
      await this.#initTrail();
    } catch (e) {
      this.#container.engine.getLogger().error(e);
    }
  }

  async #initTrail(): Promise<void> {
    const options = this.#container.actualOptions,
      trail = options.trail;

    if (!trail?.enable) {
      return;
    }

    const trailFill = trail.fill,
      opacity = inverseFactorNumerator / trail.length;

    if (trailFill.color) {
      const fillColor = rangeColorToOklch(this.#colorProvider, trailFill.color);

      if (!fillColor) {
        return;
      }

      this.#trailFill = {
        color: {
          ...fillColor,
        },
        opacity,
      };
    } else {
      const imageSource = trailFill.image;

      if (!imageSource) {
        return;
      }

      if (typeof document === "undefined") {
        if (typeof fetch !== "function" || typeof createImageBitmap !== "function") {
          throw new Error("Worker image trail requires fetch and createImageBitmap");
        }

        const response = await fetch(imageSource);

        if (!response.ok) {
          throw new Error(`Error loading trail image: ${response.status}`);
        }

        const blob = await response.blob(),
          image = await createImageBitmap(blob);

        this.#trailFill = {
          image,
          opacity,
        };

        return;
      }

      await new Promise<void>((resolve, reject) => {
        if (!trailFill.image) {
          return;
        }

        const img = safeDocument().createElement("img");

        img.addEventListener("load", () => {
          this.#trailFill = {
            image: img,
            opacity,
          };

          resolve();
        });

        img.addEventListener("error", evt => {
          this.#container.engine.getLogger().error(evt);

          reject(new Error("Error loading image"));
        });

        img.src = imageSource;
      });
    }
  }
}
