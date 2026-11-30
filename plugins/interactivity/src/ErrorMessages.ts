import { ErrorCodes } from "./ErrorCodes.js";

/**
 * Message templates for the interactivity plugin error codes, keyed by code.
 *
 * These messages are resolved locally so the package does not rely on the
 * engine's global error catalog.
 */
export const ErrorMessages: Record<string, string> = {
  [ErrorCodes.interactivityPluginNotLoaded]:
    "tsParticles Interactivity Plugin is not loaded",
  [ErrorCodes.interactivityClickHandlerNotSet]:
    "Click handlers can only be set after calling tsParticles.load()",
};
