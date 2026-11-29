import { ErrorCodes } from "./ErrorCodes.js";

/**
 * Message templates for the emitters plugin error codes, keyed by code.
 *
 * These messages are resolved locally instead of using the engine error catalog.
 */
export const ErrorMessages: Record<string, string> = {
  [ErrorCodes.emittersPluginNotLoaded]:
    "tsParticles Emitters Plugin is not loaded",
};
