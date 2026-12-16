import { ErrorCodes } from "./ErrorCodes.js";

/**
 * Message templates for the emitters path shape error codes, keyed by code.
 *
 * Messages used by the path shape's local error formatter.
 */
const ErrorMessages: Record<string, string> = {
  [ErrorCodes.emittersPathNo2dContext]: "No 2d context available",
  [ErrorCodes.emittersPathNoPathData]: "No path data available",
};

export { ErrorMessages };
