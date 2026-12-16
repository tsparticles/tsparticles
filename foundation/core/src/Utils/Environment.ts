/** Returns the current document object. */
export function safeDocument(): Document {
  return globalThis.document;
}

/** Returns a media query when the current environment supports matchMedia. */
export function safeMatchMedia(query: string): MediaQueryList | undefined {
  if (typeof matchMedia === "undefined") {
    return;
  }

  return matchMedia(query);
}
