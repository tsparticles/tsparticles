import type { IEngine } from "@tsparticles/core";
import type { ISounds } from "./Options/Interfaces/ISounds.js";
import type { ImageDisplay } from "./enums.js";
import type { Sounds } from "./Options/Classes/Sounds.js";
import type { SoundsIcon } from "./Options/Classes/SoundsIcon.js";

/** Minimal options shape read by the sounds plugin. */
export interface ISoundsOptions {
  sounds?: ISounds;
}

/** Minimal loaded options shape read by the sounds plugin. */
export interface SoundsOptions {
  fullScreen: { zIndex: number };
  sounds?: Sounds;
}

/** Engine event arguments consumed by sound event filters. */
export interface CustomEventArgs {
  container?: SoundsContainer;
  data?: unknown;
}

/** Engine capabilities used by sounds. */
export type SoundsEngine = IEngine & {
  addEventListener(
    eventName: string,
    callback: (args?: CustomEventArgs) => void,
  ): void;
  getLogger(): { error(error: unknown): void };
  getRandomFn(): () => number;
  removeEventListener(
    eventName: string,
    callback: (args?: CustomEventArgs) => void,
  ): void;
};

/** Container capabilities used by sound playback and controls. */
export interface SoundsContainer {
  actualOptions: SoundsOptions;
  audioContext?: AudioContext;
  canvas: { domElement?: HTMLElement };
  destroyed: boolean;
  engine: SoundsEngine;
  muted?: boolean;
  dispatchEvent(eventName: string): void;
}

/** Image margins for sound icons. */
export interface ImageMargins {
  right: number;
  top: number;
}

/** Initialization data for sound icon images. */
export interface InitImageData {
  clickCb: () => Promise<void>;
  container: SoundsContainer;
  display: ImageDisplay;
  iconOptions: SoundsIcon;
  margin: number;
  options: Pick<SoundsOptions, "fullScreen">;
  pos: ImageMargins;
  rightOffsets: number[];
}
