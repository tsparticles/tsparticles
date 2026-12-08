import "./pathseg.js";
import {
  type ICoordinates,
  type IDelta,
  type IDimension,
  deepExtend,
  double,
  getDistanceSq,
  half,
  isString,
  originPoint,
  percentDenominator,
  safeDocument,
} from "@tsparticles/core";
import type {
  PolygonMaskContainer,
  PolygonMaskContainerPlugin,
  PolygonMaskOutDirection,
  PolygonMaskParticle,
  PolygonMaskPluginManager,
} from "./types.js";
import { calcClosestPointOnSegment, drawPolygonMask, drawPolygonMaskPath, parsePaths, segmentBounce } from "./utils.js";
import { ErrorCodes } from "./ErrorCodes.js";
import { ErrorMessages } from "./ErrorMessages.js";
import type { ISvgPath } from "./Interfaces/ISvgPath.js";
import { PolygonMaskInlineArrangement } from "./Enums/PolygonMaskInlineArrangement.js";
import { PolygonMaskType } from "./Enums/PolygonMaskType.js";

const defaultWidth = 0;

function getErrorMessage(code: string): string {
  return ErrorMessages[code] ?? code;
}

function itemFromArray<T>(items: T[], random: () => number): T | undefined {
  if (items.length === 0) {
    return;
  }

  const value = random(),
    normalizedValue = Number.isFinite(value) ? Math.min(Math.max(value, 0), 1 - Number.EPSILON) : 0;

  return items[Math.floor(normalizedValue * items.length)];
}

/**
 * Polygon Mask manager
 */
export class PolygonMaskInstance implements PolygonMaskContainerPlugin {
  /** The polygon mask dimensions */
  dimension: IDimension;
  /** The polygon mask offset */
  offset?: ICoordinates;
  /** The parsed SVG paths */
  paths?: ISvgPath[];
  /** The raw polygon coordinates */
  raw?: ICoordinates[];
  /** The redraw timeout handle */
  redrawTimeout?: number;

  /** The particles container */
  readonly #container;
  /** The movement radius for inline particles */
  #moveRadius;
  /** The plugin manager */
  readonly #pluginManager: PolygonMaskPluginManager;
  /** The scale factor */
  #scale;

  /**
   * Creates a new PolygonMaskInstance
   * @param pluginManager - the plugin manager
   * @param container - the polygon mask container
   */
  constructor(pluginManager: PolygonMaskPluginManager, container: PolygonMaskContainer) {
    this.#container = container;
    this.#pluginManager = pluginManager;
    this.dimension = {
      height: 0,
      width: 0,
    };
    this.#moveRadius = 0;
    this.#scale = 1;
  }

  /**
   * Checks if a click position is valid inside the polygon
   * @param position - the click position
   * @returns true if the position is valid
   */
  clickPositionValid(position: ICoordinates): boolean {
    const options = this.#container.actualOptions.polygon;

    return (
      !!options?.enable &&
      options.type !== PolygonMaskType.none &&
      options.type !== PolygonMaskType.inline &&
      this.#checkInsidePolygon(position)
    );
  }

  draw(context: OffscreenCanvasRenderingContext2D): void {
    if (!this.paths?.length) {
      return;
    }

    const options = this.#container.actualOptions.polygon;

    if (!options?.enable) {
      return;
    }

    const polygonDraw = options.draw;

    if (!polygonDraw.enable) {
      return;
    }

    const rawData = this.raw;

    for (const path of this.paths) {
      const path2d = path.path2d;

      if (path2d && this.offset) {
        drawPolygonMaskPath(
          this.#pluginManager,
          context,
          path2d,
          polygonDraw.stroke,
          this.offset,
          this.#container.hdr,
          this.#container.peakNits,
          this.#container.hdrMode,
          this.#container.outputColorSpace,
        );
      } else if (rawData) {
        drawPolygonMask(
          this.#pluginManager,
          context,
          rawData,
          polygonDraw.stroke,
          this.#container.hdr,
          this.#container.peakNits,
          this.#container.hdrMode,
          this.#container.outputColorSpace,
        );
      }
    }
  }

  async init(): Promise<void> {
    const container = this.#container,
      polygonMaskOptions = container.actualOptions.polygon,
      pxRatio = container.retina.pixelRatio;

    if (!polygonMaskOptions) {
      return;
    }

    this.#moveRadius = polygonMaskOptions.move.radius * pxRatio;
    this.#scale = polygonMaskOptions.scale * pxRatio;

    /* If is set the url of svg element, load it and parse into raw polygon data */
    if (polygonMaskOptions.enable) {
      await this.#initRawData();
    }
  }

  particleBounce(particle: PolygonMaskParticle, delta: IDelta, direction: PolygonMaskOutDirection): boolean {
    return this.#polygonBounce(particle, delta, direction);
  }

  particlePosition(position?: ICoordinates): ICoordinates | undefined {
    const options = this.#container.actualOptions.polygon,
      defaultLength = 0;

    if (!(options?.enable && (this.raw?.length ?? defaultLength) > defaultLength)) {
      return;
    }

    return deepExtend({}, position ?? this.#randomPoint()) as ICoordinates;
  }

  particlesInitialization(): boolean {
    const options = this.#container.actualOptions.polygon;

    if (
      options?.enable &&
      options.type === PolygonMaskType.inline &&
      (options.inline.arrangement === PolygonMaskInlineArrangement.onePerPoint ||
        options.inline.arrangement === PolygonMaskInlineArrangement.perPoint)
    ) {
      this.#drawPoints();

      return true;
    }

    return false;
  }

  resize(): void {
    const container = this.#container,
      options = container.actualOptions.polygon;

    if (!(options?.enable && options.type !== PolygonMaskType.none)) {
      return;
    }

    if (this.redrawTimeout) {
      clearTimeout(this.redrawTimeout);
    }

    const timeout = 250;

    this.redrawTimeout = setTimeout(() => {
      void (async (): Promise<void> => {
        await this.#initRawData(true);

        await container.particles.redraw();
      })();
    }, timeout);
  }

  stop(): void {
    delete this.raw;
    delete this.paths;
  }

  #checkInsidePolygon(position?: ICoordinates): boolean {
    const container = this.#container,
      options = container.actualOptions.polygon;

    if (!options?.enable || options.type === PolygonMaskType.none || options.type === PolygonMaskType.inline) {
      return true;
    }

    // https://github.com/substack/point-in-polygon
    // ray-casting algorithm based on
    // http://www.ecse.rpi.edu/Homepages/wrf/Research/Short_Notes/pnpoly.html
    if (!this.raw) {
      throw new Error(getErrorMessage(ErrorCodes.polygonNotFound));
    }

    const canvasSize = container.canvas.size,
      x = position?.x ?? this.#container.engine.getRandom() * canvasSize.width,
      y = position?.y ?? this.#container.engine.getRandom() * canvasSize.height,
      indexOffset = 1;

    let inside = false;

    // if (this.polygonPath && position) {
    //     inside = container.canvas.isPointInPath(this.polygonPath, position);
    // } else {
    for (let i = 0, j = this.raw.length - indexOffset; i < this.raw.length; j = i++) {
      const pi = this.raw[i],
        pj = this.raw[j];

      if (!pi || !pj) {
        continue;
      }

      const intersect = pi.y > y !== pj.y > y && x < ((pj.x - pi.x) * (y - pi.y)) / (pj.y - pi.y) + pi.x;

      if (intersect) {
        inside = !inside;
      }
    }
    // }

    if (options.type === PolygonMaskType.inside) {
      return inside;
    } else {
      return !inside;
    }
  }

  #createPath2D(): void {
    const container = this.#container,
      options = container.actualOptions.polygon;

    if (!options || !this.paths?.length) {
      return;
    }

    for (const path of this.paths) {
      const pathData = typeof document === "undefined" ? undefined : path.element.getAttribute("d");

      if (pathData) {
        const path2d = new Path2D(pathData),
          matrix = safeDocument().createElementNS("http://www.w3.org/2000/svg", "svg").createSVGMatrix(),
          finalPath = new Path2D(),
          transform = matrix.scale(this.#scale);

        finalPath.addPath(path2d, transform);

        path.path2d = finalPath;
      } else {
        delete path.path2d;
      }

      if (path.path2d ?? !this.raw) {
        continue;
      }

      path.path2d = new Path2D();

      const firstIndex = 0,
        firstPoint = this.raw[firstIndex];

      if (!firstPoint) {
        continue;
      }

      path.path2d.moveTo(firstPoint.x, firstPoint.y);

      this.raw.forEach((pos, i) => {
        if (i > firstIndex) {
          path.path2d?.lineTo(pos.x, pos.y);
        }
      });

      path.path2d.closePath();
    }
  }

  /**
   * Deprecate SVGPathElement.getPathSegAtLength removed in:
   * Chrome for desktop release 62
   * Chrome for Android release 62
   * Android WebView release 62
   * Opera release 49
   * Opera for Android release 49
   * @param svgUrl - The svgUrl
   * @param force - The force
   * @returns the coordinates of the polygon
   */
  async #downloadSvgPath(svgUrl?: string, force?: boolean): Promise<ICoordinates[] | undefined> {
    const options = this.#container.actualOptions.polygon;

    if (!options) {
      return;
    }

    const url = svgUrl ?? options.url,
      forceDownload = force ?? false;

    // Load SVG from file on server
    if (!url || (this.paths !== undefined && !forceDownload)) {
      return this.raw;
    }

    const req = await fetch(url);

    if (!req.ok) {
      throw new Error(getErrorMessage(ErrorCodes.polygonDownloadError));
    }

    return this.#parseSvgPath(await req.text(), force);
  }

  #drawPoints(): void {
    if (!this.raw) {
      return;
    }

    for (const item of this.raw) {
      this.#container.particles.addParticle({
        x: item.x,
        y: item.y,
      });
    }
  }

  #getEquidistantPointByIndex(index: number): ICoordinates | undefined {
    const container = this.#container,
      options = container.actualOptions,
      polygonMaskOptions = options.polygon;

    if (!polygonMaskOptions) {
      return;
    }

    if (!this.raw?.length || !this.paths?.length) {
      throw new Error(getErrorMessage(ErrorCodes.polygonDataNotLoaded));
    }

    let offset = 0,
      point: DOMPoint | undefined;

    const baseAccumulator = 0,
      totalLength = this.paths.reduce((tot: number, path: ISvgPath) => tot + path.length, baseAccumulator),
      distance = totalLength / options.particles.number.value;

    for (const path of this.paths) {
      const pathDistance = distance * index - offset;

      if (pathDistance <= path.length) {
        point = path.element.getPointAtLength(pathDistance);

        break;
      } else {
        offset += path.length;
      }
    }

    const scale = this.#scale;

    return {
      x: (point?.x ?? originPoint.x) * scale + (this.offset?.x ?? originPoint.x),
      y: (point?.y ?? originPoint.y) * scale + (this.offset?.y ?? originPoint.y),
    };
  }

  #getPointByIndex(index: number): ICoordinates | undefined {
    if (!this.raw?.length) {
      throw new Error(getErrorMessage(ErrorCodes.polygonDataNotLoaded));
    }

    const coords = this.raw[index % this.raw.length];

    if (!coords) {
      return;
    }

    return {
      x: coords.x,
      y: coords.y,
    };
  }

  #getRandomPoint(): ICoordinates | undefined {
    if (!this.raw?.length) {
      throw new Error(getErrorMessage(ErrorCodes.polygonDataNotLoaded));
    }

    const coords = itemFromArray(this.raw, this.#container.engine.getRandomFn());

    if (!coords) {
      return;
    }

    return {
      x: coords.x,
      y: coords.y,
    };
  }

  #getRandomPointByLength(): ICoordinates | undefined {
    const container = this.#container,
      options = container.actualOptions.polygon;

    if (!options) {
      return;
    }

    if (!this.raw?.length || !this.paths?.length) {
      throw new Error(getErrorMessage(ErrorCodes.polygonDataNotLoaded));
    }

    const path = itemFromArray(this.paths, this.#container.engine.getRandomFn());

    if (!path) {
      return;
    }

    const offset = 1,
      distance = Math.floor(this.#container.engine.getRandom() * path.length) + offset,
      point = path.element.getPointAtLength(distance),
      scale = this.#scale;

    return {
      x: point.x * scale + (this.offset?.x ?? originPoint.x),
      y: point.y * scale + (this.offset?.y ?? originPoint.y),
    };
  }

  async #initRawData(force?: boolean): Promise<void> {
    const options = this.#container.actualOptions.polygon;

    if (!options) {
      return;
    }

    if (options.url) {
      this.raw = await this.#downloadSvgPath(options.url, force);
    } else if (options.data) {
      const data = options.data;

      let svg: string;

      if (isString(data)) {
        svg = data;
      } else {
        const getPath = (p: string): string => `<path d="${p}" />`,
          path = Array.isArray(data.path) ? data.path.map(getPath).join("") : getPath(data.path),
          namespaces = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';

        svg = `<svg ${namespaces} width="${data.size.width.toString()}" height="${data.size.height.toString()}">${path}</svg>`;
      }

      this.raw = this.#parseSvgPath(svg, force);
    }

    this.#createPath2D();

    this.#container.dispatchEvent("polygonMaskLoaded");
  }

  #parseSvgPath(xml: string, force?: boolean): ICoordinates[] | undefined {
    const forceDownload = force ?? false;

    if (this.paths !== undefined && !forceDownload) {
      return this.raw;
    }

    const container = this.#container,
      options = container.actualOptions.polygon;

    if (!options) {
      return;
    }

    if (typeof DOMParser === "undefined") {
      const pathMatches = xml.matchAll(/<path\b[^>]*\bd=["']([^"']+)["'][^>]*>/giu),
        scale = this.#scale,
        canvasSize = container.canvas.size,
        position = options.position ?? {
          x: 50,
          y: 50,
        },
        widthMatch = /<svg\b[^>]*\bwidth=["']([0-9.]+)/iu.exec(xml),
        heightMatch = /<svg\b[^>]*\bheight=["']([0-9.]+)/iu.exec(xml),
        svgWidth = widthMatch ? Number.parseFloat(widthMatch[1] ?? "0") * scale : defaultWidth,
        svgHeight = heightMatch ? Number.parseFloat(heightMatch[1] ?? "0") * scale : defaultWidth,
        offset = {
          x: (canvasSize.width * position.x) / percentDenominator - svgWidth * half,
          y: (canvasSize.height * position.y) / percentDenominator - svgHeight * half,
        };

      this.dimension.width = svgWidth;
      this.dimension.height = svgHeight;
      this.offset = offset;
      this.paths = [];

      const raw: ICoordinates[] = [];

      for (const match of pathMatches) {
        const points: ICoordinates[] = [],
          moves = new Set<number>(),
          pathData = match[1] ?? "",
          tokens = pathData.match(/[a-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/giu) ?? [];
        let tokenIndex = 0,
          command = "",
          current = { x: 0, y: 0 },
          subpath = { x: 0, y: 0 },
          previousCubicControl: ICoordinates | undefined,
          previousQuadraticControl: ICoordinates | undefined;
        const curveSteps = 8,
          quadraticDegree = 2,
          cubicDegree = 3,
          readNumber = (): number => {
            const value = tokens[tokenIndex++];

            return value === undefined ? originPoint.x : Number.parseFloat(value);
          },
          addPoint = (point: ICoordinates): void => {
            points.push(point);
          };

        while (tokenIndex < tokens.length) {
          const token = tokens[tokenIndex];

          if (/^[a-z]$/iu.test(token ?? "")) {
            command = token ?? "";
            tokenIndex++;
          }
          if (!command) {
            break;
          }

          const relative = command === command.toLowerCase(),
            upper = command.toUpperCase();

          if (upper !== "C" && upper !== "S") {
            previousCubicControl = undefined;
          }
          if (upper !== "Q" && upper !== "T") {
            previousQuadraticControl = undefined;
          }
          if (upper === "A") {
            delete this.paths;
            throw new Error("SVG arc commands require DOM polygon mask rendering");
          }
          if (upper === "Z") {
            addPoint({ ...subpath });
            current = { ...subpath };
            command = "";
            continue;
          }
          if (upper === "M" || upper === "L") {
            const x = readNumber(),
              y = readNumber(),
              point = {
                x: (relative ? current.x : 0) + x,
                y: (relative ? current.y : 0) + y,
              };

            if (upper === "M") {
              moves.add(points.length);
              subpath = { ...point };
              command = relative ? "l" : "L";
            }
            addPoint(point);
            current = point;
            continue;
          }
          if (upper === "H" || upper === "V") {
            const value = readNumber(),
              point =
                upper === "H"
                  ? { x: (relative ? current.x : 0) + value, y: current.y }
                  : { x: current.x, y: (relative ? current.y : 0) + value };

            addPoint(point);
            current = point;
            continue;
          }
          if (upper === "C" || upper === "S") {
            let control1 = current,
              control2: ICoordinates,
              end: ICoordinates;

            if (upper === "C") {
              control1 = {
                x: (relative ? current.x : 0) + readNumber(),
                y: (relative ? current.y : 0) + readNumber(),
              };
              control2 = {
                x: (relative ? current.x : 0) + readNumber(),
                y: (relative ? current.y : 0) + readNumber(),
              };
              end = {
                x: (relative ? current.x : 0) + readNumber(),
                y: (relative ? current.y : 0) + readNumber(),
              };
            } else {
              control2 = {
                x: (relative ? current.x : 0) + readNumber(),
                y: (relative ? current.y : 0) + readNumber(),
              };
              end = {
                x: (relative ? current.x : 0) + readNumber(),
                y: (relative ? current.y : 0) + readNumber(),
              };
              if (previousCubicControl) {
                control1 = {
                  x: current.x * quadraticDegree - previousCubicControl.x,
                  y: current.y * quadraticDegree - previousCubicControl.y,
                };
              }
            }
            const endpoint = end;

            for (let step = 1; step <= curveSteps; step++) {
              const t = step / curveSteps,
                inv = 1 - t,
                p = {
                  x:
                    inv ** cubicDegree * current.x +
                    cubicDegree * inv ** quadraticDegree * t * control1.x +
                    cubicDegree * inv * t ** quadraticDegree * control2.x +
                    t ** cubicDegree * endpoint.x,
                  y:
                    inv ** cubicDegree * current.y +
                    cubicDegree * inv ** quadraticDegree * t * control1.y +
                    cubicDegree * inv * t ** quadraticDegree * control2.y +
                    t ** cubicDegree * endpoint.y,
                };

              addPoint(p);
            }
            previousCubicControl = control2;
            current = endpoint;
            continue;
          }
          if (upper === "Q" || upper === "T") {
            let controlPoint = current;

            if (upper === "Q") {
              controlPoint = {
                x: (relative ? current.x : 0) + readNumber(),
                y: (relative ? current.y : 0) + readNumber(),
              };
            } else if (previousQuadraticControl) {
              controlPoint = {
                x: current.x * quadraticDegree - previousQuadraticControl.x,
                y: current.y * quadraticDegree - previousQuadraticControl.y,
              };
            }

            const end = { x: readNumber(), y: readNumber() },
              endpoint = {
                x: (relative ? current.x : 0) + end.x,
                y: (relative ? current.y : 0) + end.y,
              };

            for (let step = 1; step <= curveSteps; step++) {
              const t = step / curveSteps,
                inv = 1 - t;

              addPoint({
                x:
                  inv ** quadraticDegree * current.x +
                  quadraticDegree * inv * t * controlPoint.x +
                  t ** quadraticDegree * endpoint.x,
                y:
                  inv ** quadraticDegree * current.y +
                  quadraticDegree * inv * t * controlPoint.y +
                  t ** quadraticDegree * endpoint.y,
              });
            }
            previousQuadraticControl = controlPoint;
            current = endpoint;
            continue;
          }
          break;
        }

        if (!points.length) {
          continue;
        }

        let length = defaultWidth;

        for (let i = 1; i < points.length; i++) {
          const previous = points[i - 1],
            current = points[i];

          if (previous && current && !moves.has(i)) {
            length += getDistanceSq(previous, current) ** half;
          }
        }

        const syntheticElement = {
          getPointAtLength(distance: number): ICoordinates {
            if (points.length === 1) {
              return points[0] ?? originPoint;
            }

            let remaining = Math.max(defaultWidth, distance),
              lastDrawnPoint = points[0];

            for (let i = 1; i < points.length; i++) {
              const previous = points[i - 1],
                current = points[i];

              if (!previous || !current || moves.has(i)) {
                continue;
              }

              const segmentLength = getDistanceSq(previous, current) ** half;

              if (remaining <= segmentLength) {
                const ratio = segmentLength > defaultWidth ? remaining / segmentLength : defaultWidth;

                return {
                  x: previous.x + (current.x - previous.x) * ratio,
                  y: previous.y + (current.y - previous.y) * ratio,
                };
              }

              remaining -= segmentLength;
              lastDrawnPoint = current;
            }

            return lastDrawnPoint ?? originPoint;
          },
          getTotalLength(): number {
            return length;
          },
        };

        this.paths.push({
          element: syntheticElement as unknown as ISvgPath["element"],
          length,
        });
        raw.push(
          ...points.map(point => ({
            x: point.x * scale + offset.x,
            y: point.y * scale + offset.y,
          })),
        );
      }

      return raw;
    }

    const parser = new DOMParser(),
      doc = parser.parseFromString(xml, "image/svg+xml"),
      firstIndex = 0,
      svg = doc.getElementsByTagName("svg")[firstIndex];

    if (!svg) {
      return;
    }

    let svgPaths = svg.getElementsByTagName("path");

    if (!svgPaths.length) {
      svgPaths = doc.getElementsByTagName("path");
    }

    this.paths = [];

    for (let i = 0; i < svgPaths.length; i++) {
      const path = svgPaths.item(i);

      if (path) {
        this.paths.push({
          element: path,
          length: path.getTotalLength(),
        });
      }
    }

    const scale = this.#scale;

    this.dimension.width = Number.parseFloat(svg.getAttribute("width") ?? "0") * scale;
    this.dimension.height = Number.parseFloat(svg.getAttribute("height") ?? "0") * scale;

    const position = options.position ?? {
        x: 50,
        y: 50,
      },
      canvasSize = container.canvas.size;

    /* centering of the polygon mask */
    this.offset = {
      x: (canvasSize.width * position.x) / percentDenominator - this.dimension.width * half,
      y: (canvasSize.height * position.y) / percentDenominator - this.dimension.height * half,
    };

    return parsePaths(this.paths, scale, this.offset);
  }

  #polygonBounce(particle: PolygonMaskParticle, _delta: IDelta, direction: PolygonMaskOutDirection): boolean {
    const options = this.#container.actualOptions.polygon;

    if (!this.raw || !options?.enable || direction !== "top") {
      return false;
    }

    if (options.type === PolygonMaskType.inside || options.type === PolygonMaskType.outside) {
      let closest: ICoordinates | undefined;
      const pos = particle.getPosition(),
        radius = particle.getRadius(),
        radiusSq = radius * Math.abs(radius),
        offset = 1;

      for (let i = 0, j = this.raw.length - offset; i < this.raw.length; j = i++) {
        const pi = this.raw[i],
          pj = this.raw[j];

        if (!pi || !pj) {
          continue;
        }

        closest = calcClosestPointOnSegment(pi, pj, pos);

        if (getDistanceSq(pos, closest) < radiusSq) {
          segmentBounce(pi, pj, particle.velocity);

          return true;
        }
      }

      if (closest && !this.#checkInsidePolygon(pos)) {
        const factor = { x: 1, y: 1 },
          diameter = radius * double,
          inverse = -1;

        if (pos.x >= closest.x) {
          factor.x = -1;
        }

        if (pos.y >= closest.y) {
          factor.y = -1;
        }

        particle.position.x = closest.x + diameter * factor.x;
        particle.position.y = closest.y + diameter * factor.y;

        particle.velocity.mult(inverse);

        return true;
      }
    } else if (options.type === PolygonMaskType.inline) {
      const distanceSq = getDistanceSq(particle.initialPosition, particle.getPosition()),
        radius = this.#moveRadius,
        { velocity } = particle;

      if (distanceSq > radius * Math.abs(radius)) {
        velocity.x = velocity.y * half - velocity.x;
        velocity.y = velocity.x * half - velocity.y;

        return true;
      }
    }

    return false;
  }

  #randomPoint(): ICoordinates | undefined {
    const container = this.#container,
      options = container.actualOptions.polygon;

    if (!options) {
      return;
    }

    let position: ICoordinates | undefined;

    if (options.type === PolygonMaskType.inline) {
      switch (options.inline.arrangement) {
        case PolygonMaskInlineArrangement.randomPoint:
          position = this.#getRandomPoint();
          break;
        case PolygonMaskInlineArrangement.randomLength:
          position = this.#getRandomPointByLength();
          break;
        case PolygonMaskInlineArrangement.equidistant:
          position = this.#getEquidistantPointByIndex(container.particles.count);
          break;
        case PolygonMaskInlineArrangement.onePerPoint:
        case PolygonMaskInlineArrangement.perPoint:
        default:
          position = this.#getPointByIndex(container.particles.count);
      }
    } else {
      const canvasSize = container.canvas.size;

      position = {
        x: this.#container.engine.getRandom() * canvasSize.width,
        y: this.#container.engine.getRandom() * canvasSize.height,
      };
    }

    if (this.#checkInsidePolygon(position)) {
      return position;
    } else {
      return this.#randomPoint();
    }
  }
}
