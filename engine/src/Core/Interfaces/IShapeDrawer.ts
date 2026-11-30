import type {
  IParticleCanvasBoundsData,
  IParticleCanvasBoundsResult,
} from "./IParticleCanvasBounds.js";
import type { Container } from "../Container/Container.js";
import type { IShapeDrawer as ICoreShapeDrawer } from "@tsparticles/core";
import type { IShapeDrawData } from "./IShapeDrawData.js";
import type { Particle } from "../Particles/Particle.js";

/**
 * Shape drawer contract used by particle shape plugins.
 */
export interface IShapeDrawer<
  TParticle extends Particle = Particle,
> extends ICoreShapeDrawer<TParticle> {
  /**
   * Shape after draw effect function
   * @param data - the data used for drawing
   */
  afterDraw?: (data: IShapeDrawData<TParticle>) => void;

  /**
   * Shape before draw effect function
   * @param data - the data used for drawing
   */
  beforeDraw?: (data: IShapeDrawData<TParticle>) => void;

  /**
   * Shape destroy function
   * @param container - the container initializing the shape
   */
  destroy?: (container: Container) => void;

  /**
   * Shape draw function
   * @param data - the data used for drawing
   */
  draw: (data: IShapeDrawData<TParticle>) => void;

  /**
   * Shape sides count function
   * @param particle - the particle using the shape
   * @returns the number of sides for the used shape
   */
  getSidesCount?: (particle: TParticle) => number;

  /**
   * Shape init function
   * @param container - the container initializing the shape
   */
  init?: (container: Container) => Promise<void>;

  /**
   * Optional shape-owned canvas bounds check.
   * @param data - the data used for bounds evaluation
   */
  isInsideCanvas?: (
    data: IParticleCanvasBoundsData<TParticle>,
  ) => boolean | IParticleCanvasBoundsResult;

  /**
   * Shape load function
   * @param particle - the particle using the shape
   */
  loadShape?: (particle: TParticle) => void;

  /**
   * Shape particle destroy function
   * @param particle - the particle being destroyed
   */
  particleDestroy?: (particle: TParticle) => void;

  /**
   * Shape particle init function
   * @param container - the container containing the shape
   * @param particle - the particle using the shape
   */
  particleInit?: (container: Container, particle: TParticle) => void;
}
