/* eslint-disable @typescript-eslint/no-non-null-assertion */
import {
  type ICoordinates,
  type ICoordinatesWithMode,
  type IDelta,
  type IDimension,
  PixelMode,
  Vector,
  getPosition,
  getRangeValue,
  half,
  minIndex,
} from "@tsparticles/core";
import type { IMovePathGenerator, MoveContainer, MoveParticle } from "@tsparticles/plugin-move";

import type { SVGPathData } from "./types.js";
import { createSVGPaths } from "./createSVGPaths.js";
import { loadSVGFromString } from "./loadSVGFromString.js";

/** SVG path direction */
export enum SVGPathDirection {
  normal,
  reverse,
}

const minStep = 0,
  minWidth = 0,
  minScale = 1;

/**
 * SVG path particle extension type
 */
export type SVGPathParticle = MoveParticle & {
  /** Direction along the SVG path */
  svgDirection?: SVGPathDirection;
  /** Initial position when the particle started following the path */
  svgInitialPosition?: ICoordinates;
  /** Offset from the path */
  svgOffset?: IDimension;
  /** Current path index */
  svgPathIndex?: number;
  /** Speed along the path */
  svgSpeed?: number;
  /** Current step on the path */
  svgStep?: number;
};

/** @internal */
interface SVGPathOptions {
  __workerSvgPaths?: {
    length: number;
    points: { x: number; y: number }[];
  }[];
  path?: {
    data: string[];
    size: IDimension;
  };
  position?: ICoordinatesWithMode;
  reverse?: boolean;
  scale?: number;
  url?: string;
  width?: number;
}

interface ISVGPathGeneratorContainer extends MoveContainer {
  engine: MoveContainer["engine"] & {
    getLogger?: () => { error: (...args: unknown[]) => void };
  };
}

/** SVG path generator plugin */
export class SVGPathGenerator implements IMovePathGenerator {
  /** The particles container */
  readonly #container;
  /** The position offset */
  readonly #offset: ICoordinatesWithMode;
  /** The parsed SVG paths */
  #paths: SVGPathData[];
  #ready: boolean;
  #requestId: number;
  /** The result vector */
  readonly #res: Vector;
  /** Whether to reverse path direction */
  #reverse: boolean;
  /** The scale factor */
  #scale: number;
  /** The SVG size */
  readonly #size: IDimension;
  /** The path width */
  #width: number;

  /**
   * SVGPathGenerator constructor
   * @param container - The container to handle
   */
  constructor(container: ISVGPathGeneratorContainer) {
    this.#container = container;
    this.#paths = [];
    this.#ready = false;
    this.#reverse = false;
    this.#size = { width: 0, height: 0 };
    this.#scale = 1;
    this.#offset = { x: 0, y: 0, mode: PixelMode.percent };
    this.#width = 0;
    this.#requestId = 0;
    this.#res = Vector.origin;
  }

  /**
   * Generates the next position along the SVG path
   * @param particle - The particle to process
   * @param delta - The delta time
   * @returns The result
   */
  generate(particle: SVGPathParticle, delta: IDelta): Vector {
    if (!this.#ready) {
      this.#res.x = 0;
      this.#res.y = 0;

      return this.#res;
    }

    const container = this.#container,
      pxRatio = container.retina.pixelRatio;

    particle.svgDirection ??=
      this.#container.engine.getRandom() > half ? SVGPathDirection.normal : SVGPathDirection.reverse;
    particle.svgPathIndex ??= Math.floor(this.#container.engine.getRandom() * this.#paths.length);
    particle.svgSpeed ??= particle.velocity.mult(particle.retina.moveSpeed * half).length;
    particle.svgStep ??=
      getRangeValue({ min: 0, max: this.#paths[particle.svgPathIndex]!.length }, this.#container.engine.getRandomFn()) *
      pxRatio;
    particle.svgOffset ??= {
      width:
        getRangeValue({ min: -this.#width * half, max: this.#width * half }, this.#container.engine.getRandomFn()) *
        pxRatio,
      height:
        getRangeValue({ min: -this.#width * half, max: this.#width * half }, this.#container.engine.getRandomFn()) *
        pxRatio,
    };
    particle.svgInitialPosition ??= particle.position.copy();
    particle.velocity.x = 0;
    particle.velocity.y = 0;

    if (particle.svgDirection === SVGPathDirection.normal) {
      particle.svgStep += particle.svgSpeed * delta.factor;
    } else {
      particle.svgStep -= particle.svgSpeed * delta.factor;
    }

    let path = this.#paths[particle.svgPathIndex]!;

    const pathLength = path.length,
      indexOffset = 1;

    if (particle.svgStep >= pathLength) {
      particle.svgPathIndex = particle.svgPathIndex + indexOffset;

      if (particle.svgPathIndex >= this.#paths.length) {
        if (this.#reverse) {
          particle.svgPathIndex = this.#paths.length - indexOffset;

          particle.svgDirection = SVGPathDirection.reverse;
        } else {
          particle.svgPathIndex = 0;

          particle.svgStep = 0;
        }
      }
    } else if (particle.svgStep <= minStep) {
      particle.svgPathIndex = particle.svgPathIndex - indexOffset;

      if (particle.svgPathIndex < minIndex) {
        if (this.#reverse) {
          particle.svgPathIndex = 0;

          particle.svgDirection = SVGPathDirection.normal;
        } else {
          particle.svgPathIndex = this.#paths.length - indexOffset;

          path = this.#paths[particle.svgPathIndex]!;

          particle.svgStep = path.length;
        }
      }
    }

    path = this.#paths[particle.svgPathIndex]!;

    const pathElement = path.element,
      pos = pathElement.getPointAtLength(particle.svgStep),
      canvasSize = this.#container.canvas.size,
      offset = getPosition(this.#offset, canvasSize),
      scale = this.#scale * pxRatio;

    particle.position.x =
      (pos.x - this.#size.width * half) * scale + particle.svgInitialPosition.x + offset.x + particle.svgOffset.width;
    particle.position.y =
      (pos.y - this.#size.height * half) * scale + particle.svgInitialPosition.y + offset.y + particle.svgOffset.height;

    this.#res.x = 0;
    this.#res.y = 0;

    return this.#res;
  }

  /** Initializes the SVG path data */
  init(): void {
    const options = this.#container.actualOptions.particles.move.path.options as SVGPathOptions,
      position = options.position ?? this.#offset;

    this.#reverse = options.reverse ?? this.#reverse;
    this.#scale = options.scale ?? minScale;
    this.#offset.x = position.x;
    this.#offset.y = position.y;
    this.#offset.mode = position.mode;
    this.#width = options.width ?? minWidth;
    const requestId = ++this.#requestId;

    this.#paths = [];
    this.#ready = false;

    if (options.__workerSvgPaths?.length) {
      this.#paths = options.__workerSvgPaths.map(workerPath => {
        const points = workerPath.points,
          lengths: number[] = [0];

        for (let i = 1; i < points.length; i++) {
          const previous = points[i - 1],
            current = points[i];

          if (previous && current) {
            const distance = Math.hypot(current.x - previous.x, current.y - previous.y);

            lengths.push((lengths[i - 1] ?? 0) + distance);
          } else {
            lengths.push(lengths[i - 1] ?? 0);
          }
        }

        const length = lengths[lengths.length - 1] ?? 0,
          element = {
            getPointAtLength(distance: number): { x: number; y: number } {
              for (let i = 1; i < points.length; i++) {
                if (distance <= (lengths[i] ?? 0)) {
                  const previous = points[i - 1],
                    current = points[i];

                  if (previous && current) {
                    const segmentStart = lengths[i - 1] ?? 0,
                      segmentLength = (lengths[i] ?? 0) - segmentStart,
                      ratio = segmentLength > 0 ? (distance - segmentStart) / segmentLength : 0;

                    return {
                      x: previous.x + (current.x - previous.x) * ratio,
                      y: previous.y + (current.y - previous.y) * ratio,
                    };
                  }
                }
              }

              return points[points.length - 1] ?? { x: 0, y: 0 };
            },
          } as SVGPathElement;

        return { element, length };
      });
      this.#ready = this.#paths.some(path => path.length > 0);
      this.#size.height = options.path?.size.height ?? 0;
      this.#size.width = options.path?.size.width ?? 0;
    } else if (options.url && !options.path) {
      const url = options.url;

      void (async (): Promise<void> => {
        try {
          const response = await fetch(url);

          if (!response.ok) {
            throw new Error(`Failed to load SVG path from ${url}: ${response.status} ${response.statusText}`);
          }

          const data = await response.text(),
            { paths, size } = loadSVGFromString(data);

          if (requestId !== this.#requestId) {
            return;
          }

          this.#paths = paths;
          this.#ready = paths.some(path => path.length > 0);
          this.#size.width = size.width;
          this.#size.height = size.height;
        } catch (error) {
          if (requestId === this.#requestId) {
            this.#container.engine.getLogger?.().error("error loading SVG path", error);
          }
        }
      })();
    } else if (options.path) {
      const path = options.path;

      this.#paths = createSVGPaths(options.path.data);
      this.#ready = this.#paths.some(path => path.length > 0);
      this.#size.height = path.size.height;
      this.#size.width = path.size.width;
    }
  }

  /** Resets the path generator (no-op) */
  reset(): void {
    // Pending URL loads belong to the generator, not to an individual particle reset.
  }

  /** Updates the path generator (no-op) */
  update(): void {
    // do nothing
  }
}
