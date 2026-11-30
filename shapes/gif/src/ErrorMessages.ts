import { ErrorCodes } from "./ErrorCodes.js";

/**
 * Message templates for the GIF shape error codes, keyed by code.
 *
 * Placeholders use positional `{0}`, `{1}` syntax formatted by the local GIF error helper.
 */
const ErrorMessages: Record<string, string> = {
  [ErrorCodes.gifNotSupported]: "not a supported GIF file",
  [ErrorCodes.gifFrameSizeTooLarge]: "GIF frame size is to large",
  [ErrorCodes.gifFrameParseError]: 'error while parsing frame {0} "{1}"',
  [ErrorCodes.gifOffscreenCanvasUnsupported]:
    "could not create offscreen canvas context",
};

export { ErrorMessages };
