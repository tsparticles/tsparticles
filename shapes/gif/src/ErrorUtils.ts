import { ErrorMessages } from "./ErrorMessages.js";

declare const process:
  | {
      env: {
        NODE_ENV?: string;
      };
    }
  | undefined;

/** Formats a GIF shape error without registering messages in the engine. */
export function getGifErrorMessage(code: string, ...args: unknown[]): string {
  if (process?.env.NODE_ENV === "production") {
    return `[tsParticles Error ${code}] https://particles.js.org/errors/#${code}`;
  }

  const template = ErrorMessages[code] ?? `Unknown error code ${code}`;

  return template.replace(/\{(\d+)\}/g, (match, index: string): string => {
    const arg = args[Number(index)];

    if (arg === undefined) {
      return match;
    }

    if (arg instanceof Error) {
      return arg.message;
    }

    return typeof arg === "string" ||
      typeof arg === "number" ||
      typeof arg === "boolean"
      ? String(arg)
      : Object.prototype.toString.call(arg);
  });
}
