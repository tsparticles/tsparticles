import type {
  IDelta,
  IOptionLoader,
  RecursivePartial,
} from "@tsparticles/core";
import type { IInteractivityData } from "./IInteractivityData.js";
import type { IModes } from "../Options/Interfaces/Modes/IModes.js";
import type { IParticleInteractorBase } from "./IParticleInteractorBase.js";
import type { Particle } from "../types.js";

/**
  External interactor interface
 */
export interface IExternalInteractor<
  TParticle extends Particle = Particle,
> extends IParticleInteractorBase<TParticle> {
  handleClickMode?: (
    mode: string,
    interactivityData: IInteractivityData,
  ) => void;

  loadModeOptions?: (
    options: IModes & IOptionLoader<IModes>,
    ...sources: RecursivePartial<IModes | undefined>[]
  ) => void;

  interact(interactivityData: IInteractivityData, delta: IDelta): void;

  isEnabled(
    interactivityData: IInteractivityData,
    particle?: TParticle,
  ): boolean;
}
