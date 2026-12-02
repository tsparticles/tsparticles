/** Marks an options object as containing animation settings. */
export interface IAnimatable<TAnimation extends object> {
  animation: TAnimation;
}
