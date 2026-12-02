import type { EmittersEngine } from "./EmittersEngine.js";
import { ErrorCodes } from "./ErrorCodes.js";
import { ErrorMessages } from "./ErrorMessages.js";

/**
 * @param e - The event object
 */
export function ensureEmittersPluginLoaded(e: EmittersEngine): void {
  if (!e.pluginManager.addEmitterShapeGenerator) {
    throw new Error(ErrorMessages[ErrorCodes.emittersPluginNotLoaded]);
  }
}
