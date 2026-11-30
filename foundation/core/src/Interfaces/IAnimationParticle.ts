/** Minimal particle capability required by animation helpers. */
export interface IAnimationParticle {
  destroyed: boolean;
  destroy(): void;
}
