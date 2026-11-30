import type { ICoordinates, IDimension } from "@tsparticles/core";
import type {
  IEmitterShape,
  IEmitterShapeGenerator,
} from "@tsparticles/plugin-emitters";
import { EmittersCanvasShape } from "./EmittersCanvasShape.js";
import { EmittersCanvasShapeOptions } from "./Options/Classes/EmittersCanvasShapeOptions.js";
import type { IEmittersCanvasShapeOptions } from "./Options/Interfaces/IEmittersCanvasShapeOptions.js";

type EmitterContainer = Parameters<
  IEmitterShapeGenerator<IEmittersCanvasShapeOptions>["generate"]
>[0];

export class EmittersCanvasShapeGenerator implements IEmitterShapeGenerator<IEmittersCanvasShapeOptions> {
  generate(
    container: EmitterContainer,
    position: ICoordinates,
    size: IDimension,
    fill: boolean,
    options: IEmittersCanvasShapeOptions,
  ): IEmitterShape {
    const shapeOptions = new EmittersCanvasShapeOptions();

    shapeOptions.load(options);

    return new EmittersCanvasShape(
      container,
      position,
      size,
      fill,
      shapeOptions,
    );
  }
}
