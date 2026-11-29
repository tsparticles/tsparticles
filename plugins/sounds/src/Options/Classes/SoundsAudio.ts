import {
  type IOptionLoader,
  type RecursivePartial,
  isNull,
  loadProperty,
} from "@tsparticles/core";
import type { ISoundsAudio } from "../Interfaces/ISoundsAudio.js";

export class SoundsAudio implements ISoundsAudio, IOptionLoader<ISoundsAudio> {
  loop = false;
  source = "";

  load(data?: RecursivePartial<ISoundsAudio | string>): void {
    if (isNull(data)) {
      return;
    }

    if (typeof data === "object") {
      loadProperty(this, "loop", data.loop);

      if (data.source !== undefined) {
        this.source = data.source;
      }
    } else {
      this.source = data;
    }
  }
}
