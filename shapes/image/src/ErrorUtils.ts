import { ErrorMessages } from "./ErrorMessages.js";

/**
 * Formats image-shape errors without depending on engine-owned error utilities.
 * @param code - The stable image error code.
 * @param args - Arguments interpolated into the development message.
 * @returns The formatted error message.
 */
export function getErrorMessage(code: string, ...args: unknown[]): string {
  if (typeof process === "undefined" ? false : process.env.NODE_ENV === "production") {
    return `[tsParticles Error ${code}] https://particles.js.org/errors/#${code}`;
  }

  const template = ErrorMessages[code] ?? `Unknown error code ${code}`;

  return template.replace(/\{(\d+)\}/g, (match, index: string) => {
    const arg = args[Number(index)];

    if (arg === undefined) {
      return match;
    }

    if (arg instanceof Error) {
      return arg.message;
    }

    return typeof arg === "string" || typeof arg === "number" || typeof arg === "boolean" || typeof arg === "bigint"
      ? String(arg)
      : Object.prototype.toString.call(arg);
  });
}

declare const process:
  | {
      env: {
        NODE_ENV?: string;
      };
    }
  | undefined;
