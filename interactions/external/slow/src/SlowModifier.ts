/** Slow modifier implementing IParticleModifier for the slow interactor */
export class SlowModifier {
  enabled = false;
  readonly id = "slow";
  readonly priority = 100;
  speedFactor = 1;
}
