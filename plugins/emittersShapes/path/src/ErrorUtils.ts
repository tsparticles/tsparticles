import { ErrorMessages } from "./ErrorMessages.js";

/** Resolves an error message owned by the emitter path shape. */
export function getPathErrorMessage(code: string): string {
  // eslint-disable-next-line @typescript-eslint/prefer-optional-chain -- optional chaining would throw on a missing global
  if (typeof process !== "undefined" && process.env.NODE_ENV === "production") {
    return `[tsParticles Error ${code}] https://particles.js.org/errors/#${code}`;
  }

  return ErrorMessages[code] ?? code;
}

declare const process:
  | {
      env: {
        NODE_ENV?: string;
      };
    }
  | undefined;
