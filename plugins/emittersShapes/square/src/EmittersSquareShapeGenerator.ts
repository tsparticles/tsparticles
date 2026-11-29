import type { ICoordinates, IDimension } from "@tsparticles/core";
import type {
  IEmitterShape,
  IEmitterShapeGenerator,
} from "@tsparticles/plugin-emitters";
import { EmittersSquareShape } from "./EmittersSquareShape.js";

export class EmittersSquareShapeGenerator implements IEmitterShapeGenerator {
  generate(
    _container: unknown,
    position: ICoordinates,
    size: IDimension,
    fill: boolean,
    options: unknown,
  ): IEmitterShape {
    return new EmittersSquareShape(position, size, fill, options);
  }
}
