import type { IInteractivityOptions, InteractivityOptions } from "../types.js";
import type { InteractorType } from "../Enums/InteractorType.js";

/** Interactor base interface */
export interface IInteractor {
  /** Loads interactor options from source options */
  loadOptions?: (
    options: InteractivityOptions,
    ...sources: (IInteractivityOptions | undefined)[]
  ) => void;

  /** The maximum distance for this interactor */
  maxDistance: number;

  /** The interactor type */
  type: InteractorType;

  /** Initializes the interactor */
  init(): void;
}
