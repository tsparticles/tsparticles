import { ErrorMessages } from "./ErrorMessages.js";

/** Formats an interaction error using this package's own message catalog. */
export function getErrorMessage(code: string, ...args: unknown[]): string {
  if (process?.env.NODE_ENV === "production") {
    return `[tsParticles Error ${code}] https://particles.js.org/errors/#${code}`;
  }

  const template = ErrorMessages[code] ?? `Unknown error code ${code}`;

  return template.replace(/\{(\d+)\}/g, (match, index: string) => {
    const arg = args[Number(index)];

    if (arg === undefined) {
      return match;
    }

    if (typeof arg === "string") {
      return arg;
    }

    if (
      typeof arg === "number" ||
      typeof arg === "boolean" ||
      typeof arg === "bigint" ||
      typeof arg === "symbol"
    ) {
      return String(arg);
    }

    if (typeof arg === "undefined") {
      return match;
    }

    if (arg === null) {
      return "null";
    }

    if (typeof arg === "function") {
      return `[function ${arg.name}]`;
    }

    if (typeof arg === "object") {
      try {
        return JSON.stringify(arg);
      } catch {
        return "[unserializable]";
      }
    }

    return match;
  });
}

declare const process:
  | {
      env: {
        NODE_ENV?: string;
      };
    }
  | undefined;
