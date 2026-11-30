import type {
  IEmitterFill,
  IEmitterSpawn,
  IEmitterStroke,
} from "../Interfaces/IEmitterSpawn.js";
import {
  type IOptionLoader,
  type RangeValue,
  type RecursivePartial,
  isNull,
  loadProperty,
  loadRangeProperty,
} from "@tsparticles/core";
import { EmitterColor } from "./EmitterColor.js";

class EmitterFill implements IEmitterFill, IOptionLoader<IEmitterFill> {
  color?: EmitterColor;
  enable = true;
  opacity: RangeValue = 1;

  load(data?: RecursivePartial<IEmitterFill>): void {
    if (isNull(data)) {
      return;
    }

    if (data.color !== undefined) {
      this.color ??= new EmitterColor();
      this.color.load(data.color);
    }

    loadProperty(this, "enable", data.enable);
    loadRangeProperty(this, "opacity", data.opacity);
  }
}

class EmitterStroke implements IEmitterStroke, IOptionLoader<IEmitterStroke> {
  color?: EmitterColor;
  opacity?: RangeValue;
  width: RangeValue = 0;

  load(data?: RecursivePartial<IEmitterStroke>): void {
    if (isNull(data)) {
      return;
    }

    if (data.color !== undefined) {
      this.color ??= new EmitterColor();
      this.color.load(data.color);
    }

    loadRangeProperty(this, "width", data.width);
    loadRangeProperty(this, "opacity", data.opacity);
  }
}

export class EmitterSpawn
  implements IEmitterSpawn, IOptionLoader<IEmitterSpawn>
{
  fill?: EmitterFill;

  stroke?: EmitterStroke;

  load(data?: RecursivePartial<IEmitterSpawn>): void {
    if (isNull(data)) {
      return;
    }

    if (data.fill) {
      this.fill ??= new EmitterFill();

      this.fill.load(data.fill);
    }

    if (data.stroke) {
      this.stroke ??= new EmitterStroke();

      this.stroke.load(data.stroke);
    }
  }
}
