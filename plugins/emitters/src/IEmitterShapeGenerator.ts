import type { ICoordinates, IDimension } from "@tsparticles/core";
import type { IEmitterShape } from "./IEmitterShape.js";

/** Container rendering capability used by emitter shape generators. */
export interface EmitterShapeContainer {
  canvas: { render: { settings: CanvasRenderingContext2DSettings } };
}

export interface IEmitterShapeGenerator<TOptions = unknown> {
  generate(
    container: EmitterShapeContainer,
    position: ICoordinates,
    size: IDimension,
    fill: boolean,
    options: TOptions,
  ): IEmitterShape;
}
