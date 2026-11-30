import type {
  IMotionOptions,
  MotionContainer,
  MotionOptions,
} from "./types.js";
import { Motion } from "./Options/Classes/Motion.js";
import type { MotionPluginInstance } from "./MotionPluginInstance.js";
import type { RecursivePartial } from "@tsparticles/core";

/**
 */
export class MotionPlugin {
  readonly id = "motion";

  async getPlugin(container: MotionContainer): Promise<MotionPluginInstance> {
    const { MotionPluginInstance } = await import("./MotionPluginInstance.js");

    return new MotionPluginInstance(container);
  }

  loadOptions(
    _container: unknown,
    options: MotionOptions,
    source?: RecursivePartial<IMotionOptions>,
  ): void {
    if (!this.needsPlugin()) {
      return;
    }

    let motionOptions = options.motion;

    if (!motionOptions?.load) {
      options.motion = motionOptions = new Motion();
    }

    motionOptions.load(source?.motion);
  }

  needsPlugin(): boolean {
    return true;
  }
}
