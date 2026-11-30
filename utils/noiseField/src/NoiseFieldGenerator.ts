import type { IFactorValues, IOffsetValues } from "./IFactorOffsetValues.js";
import type {
  IMovePathGenerator,
  MoveParticle,
} from "@tsparticles/plugin-move";
import { Vector, deepExtend, doublePI, identity } from "@tsparticles/core";
import type { INoiseFieldOptions } from "./INoiseFieldOptions.js";
import type { INoiseGenerator } from "./INoiseGenerator.js";

export interface INoiseFieldContainer {
  actualOptions: {
    particles: {
      move: {
        path: {
          options: Record<string, unknown>;
        };
      };
    };
  };
  canvas: {
    render: {
      draw: (
        callback: (context: OffscreenCanvasRenderingContext2D) => void,
      ) => void;
    };
    size: {
      height: number;
      width: number;
    };
  };
  engine: {
    getRandom: () => number;
  };
  zLayers: number;
}

const originCoordinate = 0,
  firstIndex = 0,
  empty = 0,
  optionsSizeOffset = 1,
  transformDefaultValues = {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 0,
    f: 0,
  },
  defaultOptions: INoiseFieldOptions = {
    draw: false,
    size: 20,
    increment: 0.004,
    columns: 0,
    rows: 0,
    layers: 0,
    width: 0,
    height: 0,
    factor: {
      angle: 0.02,
      length: 0.01,
    },
    offset: {
      x: 40000,
      y: 40000,
      z: 40000,
    },
  },
  globalEvents = globalThis as unknown as Pick<
    Partial<typeof globalThis>,
    "addEventListener" | "removeEventListener"
  >;

export abstract class NoiseFieldGenerator implements IMovePathGenerator {
  readonly container: INoiseFieldContainer;
  field: Vector[][][];
  readonly noiseGen: INoiseGenerator;
  noiseW: number;
  readonly options: INoiseFieldOptions;
  readonly #res: Vector;
  #resizeHandler?: () => void;

  protected constructor(
    container: INoiseFieldContainer,
    noiseGen: INoiseGenerator,
  ) {
    this.container = container;
    this.noiseGen = noiseGen;
    this.field = [];
    this.noiseW = 0;
    this.#res = Vector.origin;
    this.options = deepExtend({}, defaultOptions) as INoiseFieldOptions;
  }

  destroy(): void {
    if (this.#resizeHandler) {
      globalEvents.removeEventListener?.("resize", this.#resizeHandler);
      this.#resizeHandler = undefined;
    }
  }

  generate(particle: MoveParticle): Vector {
    const pos = particle.getPosition(),
      { size } = this.options,
      sizeFactor = identity / size,
      point = {
        x: Math.max(Math.floor(pos.x * sizeFactor), originCoordinate),
        y: Math.max(Math.floor(pos.y * sizeFactor), originCoordinate),
        z: Math.max(Math.floor(pos.z * sizeFactor), originCoordinate),
      },
      { field } = this,
      fieldPoint = field[point.x]?.[point.y]?.[point.z];

    if (fieldPoint) {
      this.#res.x = fieldPoint.x;
      this.#res.y = fieldPoint.y;
    } else {
      this.#res.x = 0;
      this.#res.y = 0;
    }

    return this.#res;
  }

  init(): void {
    this.#setup();
  }

  reset(): void {
    // nothing to do
  }

  update(): void {
    this.#calculateField();

    this.noiseW += this.options.increment;

    if (!this.options.draw) {
      return;
    }

    this.container.canvas.render.draw((ctx) => {
      this.#drawField(ctx);
    });
  }

  #calculateField(): void {
    const field = this.field,
      noiseGen = this.noiseGen,
      options = this.options,
      noiseW = this.noiseW,
      lengthFactor = options.factor.length,
      angleFactor = options.factor.angle;

    for (let x = 0; x < options.columns; x++) {
      const xColumn = field[x];

      if (!xColumn) {
        continue;
      }

      for (let y = 0; y < options.rows; y++) {
        const yColumn = xColumn[y];

        if (!yColumn) {
          continue;
        }

        for (let z = 0; z < options.layers; z++) {
          const cell = yColumn[z];

          if (!cell) {
            continue;
          }

          cell.length = noiseGen.noise4d(
            x * lengthFactor + options.offset.x,
            y * lengthFactor + options.offset.y,
            z * lengthFactor + options.offset.z,
            noiseW,
          );
          cell.angle =
            noiseGen.noise4d(
              x * angleFactor,
              y * angleFactor,
              z * angleFactor,
              noiseW,
            ) * doublePI;
        }
      }
    }
  }

  #drawField(ctx: OffscreenCanvasRenderingContext2D): void {
    const { field, options } = this;

    for (let x = 0; x < options.columns; x++) {
      const xColumn = field[x];

      if (!xColumn) {
        continue;
      }

      for (let y = 0; y < options.rows; y++) {
        const yColumn = xColumn[y];

        if (!yColumn) {
          continue;
        }

        const cell = yColumn[firstIndex]; // only 2D

        if (!cell) {
          continue;
        }

        const { angle, length } = cell;

        ctx.setTransform(
          transformDefaultValues.a,
          transformDefaultValues.b,
          transformDefaultValues.c,
          transformDefaultValues.d,
          x * this.options.size,
          y * this.options.size,
        );
        ctx.rotate(angle);
        ctx.strokeStyle = "white";
        ctx.beginPath();
        ctx.moveTo(originCoordinate, originCoordinate);
        ctx.lineTo(originCoordinate, this.options.size * length);
        ctx.stroke();
        ctx.setTransform(
          transformDefaultValues.a,
          transformDefaultValues.b,
          transformDefaultValues.c,
          transformDefaultValues.d,
          transformDefaultValues.e,
          transformDefaultValues.f,
        );
      }
    }
  }

  #initField(): void {
    const { columns, rows, layers } = this.options;

    this.field = new Array<Vector[][]>(columns);

    for (let x = 0; x < columns; x++) {
      const newX = new Array<Vector[]>(rows);

      for (let y = 0; y < rows; y++) {
        const newY = new Array<Vector>(layers);

        for (let z = 0; z < layers; z++) {
          newY[z] = Vector.origin;
        }

        newX[y] = newY;
      }

      this.field[x] = newX;
    }
  }

  #resetField(): void {
    const container = this.container,
      sourceOptions = container.actualOptions.particles.move.path.options,
      { options } = this;

    options.width = container.canvas.size.width;
    options.height = container.canvas.size.height;
    options.size =
      (sourceOptions["size"] as number) > empty
        ? (sourceOptions["size"] as number)
        : defaultOptions.size;
    options.increment =
      (sourceOptions["increment"] as number) > empty
        ? (sourceOptions["increment"] as number)
        : defaultOptions.increment;
    options.draw = !!sourceOptions["draw"];

    const offset = sourceOptions["offset"] as IOffsetValues | undefined;

    options.offset.x = offset?.x ?? defaultOptions.offset.x;
    options.offset.y = offset?.y ?? defaultOptions.offset.y;
    options.offset.z = offset?.z ?? defaultOptions.offset.z;

    const factor = sourceOptions["factor"] as IFactorValues | undefined;

    options.factor.angle = factor?.angle ?? defaultOptions.factor.angle;
    options.factor.length = factor?.length ?? defaultOptions.factor.length;
    options.seed = sourceOptions["seed"] as number | undefined;

    this.noiseGen.seed(options.seed ?? container.engine.getRandom());

    options.columns =
      Math.floor(options.width / options.size) + optionsSizeOffset;
    options.rows =
      Math.floor(options.height / options.size) + optionsSizeOffset;
    options.layers =
      Math.floor(container.zLayers / options.size) + optionsSizeOffset;

    this.#initField();
  }

  #setup(): void {
    this.noiseW = 0;

    this.#resetField();

    this.destroy();
    this.#resizeHandler = (): void => {
      this.#resetField();
    };

    globalEvents.addEventListener?.("resize", this.#resizeHandler);
  }
}
