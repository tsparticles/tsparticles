import type { ICoordinates, IDimension } from "@tsparticles/core";
import type {
  IEmitterShape,
  IEmitterShapeGenerator,
} from "@tsparticles/plugin-emitters";
import { EmittersPathShape } from "./EmittersPathShape.js";
import { EmittersPathShapeOptions } from "./Options/Classes/EmittersPathShapeOptions.js";
import type { IEmittersPathShapeOptions } from "./Options/Interfaces/IEmittersPathShapeOptions.js";

type EmitterContainer = Parameters<
  IEmitterShapeGenerator<IEmittersPathShapeOptions>["generate"]
>[0];

export class EmittersPathShapeGenerator implements IEmitterShapeGenerator<IEmittersPathShapeOptions> {
  generate(
    container: EmitterContainer,
    position: ICoordinates,
    size: IDimension,
    fill: boolean,
    options: IEmittersPathShapeOptions,
  ): IEmitterShape {
    const shapeOptions = new EmittersPathShapeOptions();

    shapeOptions.load(options);

    return new EmittersPathShape(
      container.canvas.render.settings,
      position,
      size,
      fill,
      shapeOptions,
    );
  }
}
