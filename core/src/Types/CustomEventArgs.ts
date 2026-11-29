/** Custom event arguments shared with extension configuration callbacks. */
export interface CustomEventArgs {
  /** Container that emitted the event, when available. */
  container?: unknown;
  /** Additional event data. */
  data?: unknown;
}
